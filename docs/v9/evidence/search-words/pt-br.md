# Search words: Brazilian Portuguese (pt-br, market br)

Read at origin/master 96512916b.

## 1. Verdict

Mixed. The method keeps English names: "planning poker", "scrum poker", "story points", "sprint planning", "velocity".
The questions around them are Portuguese: "como funciona", "o que são", "como calcular", "grátis", "reunião de refinamento".
Keep glossary-i18n.md; lead titles with the English term inside a Portuguese sentence, addressed to "você".

## 2. Terms

AC = Google autocomplete (hl=pt-BR, gl=br). None of my recommendations differs from docs/v9/glossary-i18n.md. Not listed there: scrum poker, estimate, backlog refinement, sprint planning, T-shirt sizes, velocity, facilitator.

|English|say this|never this|evidence|
|-|-|-|-|
|planning poker (tool, game)|planning poker|"pôquer de planejamento" as head term|AC: "planning poker online", "como funciona"; "poker de planejamento" suggests only itself|
|scrum poker|scrum poker (second name)|"pôquer do Scrum"|AC: "scrum poker online", "poker scrum"|
|story points|story points|"pontos de história" (once as a gloss)|AC: "story points x horas"; Atlassian BR writes "pontos da história"|
|estimate / estimation|estimar, estimativa|"orçar", "chutar"|AC: "estimativa scrum", "estimativa de esforço scrum"|
|card|carta|"cartão" (that is the result panel)|AC: "cartas para planning poker"|
|deck|baralho|"deck" in prose|AC: "baralho scrum" (thin); dev.to writes "deck"|
|round|rodada|"round"|glossary; no AC signal|
|reveal|revelar|"desvelar"|glossary; no AC signal|
|re-vote|votar de novo|"revotar"|glossary; no AC signal|
|consensus|consenso|"acordo total"|K21, site usage|
|spread|dispersão|"spread"|glossary; no AC signal|
|backlog refinement|refinamento do backlog; "refinamento de backlog" in titles|"afinação"|AC: "reunião de refinamento de backlog", "grooming scrum"; Atlassian BR|
|sprint planning|Sprint Planning, planejamento da sprint|"planeamento" (pt-PT)|AC both; Scrum Guide PT-BR, Atlassian BR|
|T-shirt sizes|tamanhos de camiseta (T-shirt sizing), P M G|"t-shirts"|AC: "t shirt size scrum"; K21|
|velocity|velocity ("velocidade do time" as gloss)|"rapidez"|AC: "como calcular velocity scrum"; "velocidade do time scrum" none|
|room|sala|"quarto"|glossary; no AC signal|
|facilitator|quem conduz; facilitador|"moderador"|site usage; no AC signal|
|spectator|espectador|"observador"|glossary; no AC signal|

Portugal (gl=pt): suggestions were almost all English; no pt-PT variant.

## 3. Page map

Paths are under /pt-br. Lengths include the " | Free Planning Poker" suffix (apps/site/src/layouts/base.astro:47); paste titles without it. Only the pillar has a separate "heading" field; elsewhere a different H1 needs one. Some long-tail phrases have no autocomplete signal and only keep pages apart.

|address|search phrase|title|H1|description|
|-|-|-|-|-|
|/pt-br|planning poker online grátis|Free Planning Poker online e grátis \| Scrum poker|Estime seus story points|Planning poker online grátis: crie uma sala, envie o link e estime com o time. Sem cadastro, rodadas ilimitadas, código aberto.|
|/pt-br/guide|planning poker como funciona|Planning poker: como funciona|Planning poker: como funciona e como jogar|A rodada passo a passo, baralhos, story points, dispersão, times remotos e grandes e os erros a evitar.|
|guides/decks|cartas de planning poker|Cartas de planning poker: qual usar?|= title|Fibonacci, modificada, tamanhos de camiseta, potências de dois ou cartas próprias: quando usar cada baralho.|
|guides/large-rooms|planning poker com time grande|Planning poker com time grande|Planning poker com 10 a 30 pessoas|Como conduzir a estimativa de 10 a 30 pessoas sem travar o grupo: quem vota, quem revela e o ritmo.|
|guides/remote-estimation|planning poker remoto|Planning poker remoto: passo a passo|= title|Estimativa ágil com o time remoto: o que preparar, como votar e o que costuma dar errado.|
|guides/story-points-vs-hours|story points x horas|Story points x horas: qual usar?|= title|Quando estimar em story points, quando em horas e por que não converter um no outro por taxa fixa.|
|guides/when-a-spread-means-split|quando quebrar uma user story|Quando quebrar uma user story?|= title|Três sinais de que a história deve ser quebrada em vez de votada de novo no planning poker.|
|glossary/planning-poker|o que é planning poker|O que é planning poker?|= title|Técnica de estimativa ágil: cada um escolhe uma carta em segredo, todas viram juntas e o time conversa.|
|glossary/story-points|o que são story points|O que são story points?|= title|Story points medem o esforço relativo de uma história: complexidade, risco e volume, não horas.|
|glossary/fibonacci-sequence|fibonacci scrum|Fibonacci no Scrum: a escala|Sequência de Fibonacci no Scrum|Por que o planning poker usa 1, 2, 3, 5, 8, 13 e 21 e como ler os intervalos.|
|glossary/t-shirt-sizing|t shirt size scrum|T-shirt size no Scrum|T-shirt sizing: tamanhos de camiseta|Estimativa de PP a GG: quando usar, como mapear para pontos e onde ela falha.|
|glossary/backlog-refinement|refinamento de backlog|Refinamento de backlog: o que é|= title|O que acontece na reunião de refinamento, quem participa e o papel da estimativa.|
|glossary/sprint-planning|planejamento da sprint|Planejamento da sprint: o que é|= title|O evento do Scrum que abre a sprint: quem participa, quanto dura e onde entra a estimativa.|
|glossary/velocity|como calcular velocity scrum|Velocity no Scrum: como calcular|= title|Velocity é o que o time conclui por sprint. Como calcular a média e usá-la para prever.|
|glossary/consensus|consenso no planning poker|Consenso no planning poker|= title|Consenso é concordância suficiente para usar a estimativa, não cartas iguais.|
|glossary/spread|dispersão no planning poker|Dispersão no planning poker|= title|A distância entre a menor e a maior carta, e o que ela diz ao time.|
|glossary/re-vote|votar de novo planning poker|Votar de novo no planning poker|= title|Quando fazer uma segunda votação no mesmo item e quando parar.|
|glossary/anchoring|viés de ancoragem estimativa|Viés de ancoragem na estimativa|= title|Como o primeiro número ouvido puxa as estimativas e por que as cartas ficam escondidas.|
|glossary/relative-estimation|estimativa relativa|Estimativa relativa: o que é|= title|Dimensionar o trabalho comparando com histórias conhecidas, em vez de prever horas.|
|vs/{slug}|alternativa ao {Ferramenta}|Alternativa ao {Ferramenta}: Free Planning Poker|= title|{Ferramenta} ou Free Planning Poker? Limites, cadastro, anúncios e cookies comparados, cada fato com data e fonte.|
|blog/how-long-…|quanto tempo dura planning poker|Quanto tempo dura um planning poker?|= title|Quanto reservar por item e por sessão, o que dizem as fontes e como medir as suas rodadas.|
|blog/team-never-agrees…|time não chega a consenso|Time não chega a consenso: o que fazer|= title|Como destravar uma história e achar a causa quando o desacordo se repete na estimativa.|
|/pt-br/docs|como usar o Free Planning Poker|Como usar o Free Planning Poker|Documentação|Como criar uma sala, jogar uma rodada, cuidar da sala e o que fazer quando algo dá errado.|

vs: all seven comparison pages.

## 4. Text that fails a native ear

"landing" is apps/site/src/strings.landing.pt-br.ts; others are apps/site/src/content/<section>/pt-br/<file>.md.

|file|now|better|why|
|-|-|-|-|
|landing|Repleto de recursos|O que a sala faz|calque|
|landing|Adorado por times ágeis do mundo todo|Usado por times ágeis no mundo todo|"Adorado" reads as ad copy|
|landing|Essa é uma rodada completa.|Pronto, a rodada foi assim.|literal "That is a whole round"|
|landing|A carta mais baixa e a mais alta explicam primeiro|Quem jogou a menor e a maior carta explica primeiro|cards cannot explain|
|landing|Integre sua ferramenta de planejamento|Traga os tickets da sua ferramenta|integration is only planned|
|landing|Rode por conta própria|Hospede você mesmo|stiff calque|
|landing|Nada para aceitar, então não há aviso.|Nada para aceitar, nenhum banner.|English "so there is no"|
|landing|Nenhum no site, nenhum na sala.|Nem no site, nem na sala.|native negation|
|pillar/guide|duas pessoas seniores tomaram com debates|duas pessoas experientes monopolizaram com debates|broken collocation|
|pillar/guide|facilitava um planning de XP|facilitava uma reunião de planejamento de XP|bare "um planning" is jargon here|
|pillar/guide|É isso que as horas não fazem.|Isso as horas não conseguem fazer.|calque|
|pillar/guide|Uma data ainda sai dos pontos|Os pontos ainda permitem prever uma data|awkward order|
|guides/remote-estimation|O que dá errado no remoto|O que dá errado à distância|"no remoto" is clipped slang|
|guides/remote-estimation|até que um falante os tenha lido por inteiro|até que um falante nativo os revise por completo|"falante" alone is incomplete|
|guides/large-rooms|Um grupo de 25 passa bem desse tamanho|Um grupo de 25 está muito acima desse tamanho|reads as "gets along fine"|
|guides/story-points-vs-hours|Deixem as horas onde são devidas|Deixem as horas onde fazem sentido|calque of "where they belong"|
|guides/story-points-vs-hours|contra essas, não contra o relógio|comparando com essas, não com o relógio|"estimar contra" is English|
|blog/how-long-should-a-planning-poker-round-take|estacione o item e pegue o próximo|deixe o item para depois e siga|"estacionar" calques "park"|
|blog/how-long-should-a-planning-poker-round-take|depois de duas sessões suas|depois de duas sessões do seu time|dangling possessive|
|vs/parabol|Fibonacci modificado,|Fibonacci modificada,|guide and landing say "modificada"|

## 5. Missing pages

1. "o que é o café no planning poker" (AC suggestion). Only a passing mention in the decks guide; add a glossary entry for the ? and coffee cards.
2. "planning poker jira" and "planning poker teams" / "microsoft teams" (AC: "planning poker jira plugin", "planning poker teams app"). A guide can cover Jira CSV import and sharing the link in Teams, stating there is no plugin.

## 6. Reach

- Google, Brazil: needs the Portuguese titles above on indexed pages with pt-BR hreflang (fp04 owns that).
- Bing: needs the pt-br URLs in a submitted sitemap. Its share in Brazil was not checked.
- Portuguese references found (K21 glossary, dev.to, Atlassian BR, Miro, monday): the pillar guide is what we have to earn links beside them.

## Limits

Web search (agw) was not geolocated to Brazil and returned mostly English pages, so it is not a Google Brazil ranking. Portuguese job texts with these terms: not found. Room catalogue not reviewed.
