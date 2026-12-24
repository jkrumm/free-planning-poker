# English (en; us, gb and every market without its own page)

## 1. Verdict
English is what the other five maps translate from, and its titles were written as headlines rather than as searches. The names people type are "planning poker", "scrum poker" and "story points"; the questions are "what are", "vs hours", "cards", "rules", "alternative".

Read on 2026-12-24: Google autocomplete (`hl=en`, `gl=us`), a web search per main phrase, and the ranking pages named below.

**Not measured:** search volume, rank and click figures (no Search Console, no keyword tool). The web search is not a Google results page. No volume is claimed anywhere in this file.

## 2. Terms

|say this|also carried|evidence|
|-|-|-|
|planning poker|scrum poker as second name|AC "planning poker online", "online free", "jira", "cards"; Wikipedia: "also called Scrum poker"|
|scrum poker|planning poker|AC "scrum poker online", "free", "cards"; Atlassian's page is titled with it|
|story points|—|AC "story points to hours", "vs hours", "fibonacci", "meaning"; Atlassian, Asana|
|planning poker cards|deck in the body|AC "cards pdf", "cards printable", "cards fibonacci"; "planning poker deck" completes to "cards"|
|agile estimation techniques|estimation method in the body|AC "agile estimation techniques", "estimation techniques in agile scrum"; "estimation methods" completes to civil engineering and statistics|
|Fibonacci in Scrum|Fibonacci sequence|AC "fibonacci scrum points", "fibonacci scrum poker"|
|remote planning poker|remote estimation|AC on "remote estimation" is mostly jobs; "planning poker remote" returns nothing, so the phrase is a descriptive choice|
|when to split a user story|spread|AC "when to split a user story", "how to split a user story in jira"; no signal for "spread in estimation"|
|sprint velocity|velocity|AC "sprint velocity formula", "meaning", "calculation"|
|{tool} alternative|vs|AC "parabol alternatives", "planitpoker alternative", "planning poker online alternative"; none for "kollabe alternative", which the search still answers with alternative pages|

## 3. Page map
The site appends " | Free Planning Poker" (22 characters) unless the title holds that name (apps/site/src/layouts/base.astro). The H1 of a guide stays a question (apps/site/test/guide.site.test.ts). One phrase per address, no phrase twice. The landing page's first screen is the owner's and unchanged (docs/design/verdicts.md v55 to v66). Phrases for large rooms, consensus, spread, re-vote and anchoring had no autocomplete signal and are descriptive.

|address|phrase|title|H1|description|
|-|-|-|-|-|
|/|planning poker online|Free Planning Poker Online \| Scrum Poker, No Sign-Up|Free-Planning-Poker.com Estimate your story points|Free-Planning-Poker.com: scrum poker for your story points. Share a link and plan. No sign-up, unlimited rounds, open source.|
|/guide|planning poker rules|Planning poker rules and how to play \| Free Planning Poker|Planning poker: rules and how to play|How planning poker works, in eight short chapters: try a round, see why the cards stay hidden, choose a deck and take a sheet into your first session.|
|/guides/decks|planning poker cards|Planning poker cards: decks and values \| Free Planning Poker|Which planning poker cards should a team use?|Fibonacci, modified Fibonacci, T-shirt sizes, powers of two or your own cards: what each planning poker deck is for and how they relate.|
|/guides/printable-cards|printable planning poker cards|Printable planning poker cards (PDF) \| Free Planning Poker|Which planning poker cards should you print?|Free PDF sheets with Fibonacci or T-shirt cards, for A4 and US Letter, with a ? card, a coffee card and lines to cut along.|
|/guides/estimation-methods|agile estimation techniques|Agile estimation techniques compared \| Free Planning Poker|Which agile estimation technique should you use?|Planning poker, affinity estimation, Magic Estimation, T-shirt sizes and Wideband Delphi compared by backlog, group, time and result, with steps.|
|/guides/large-rooms|planning poker large team|Planning poker with a large team \| Free Planning Poker|How do you run planning poker with 10 to 30 people?|One room holds up to 30 players. What Free Planning Poker does with that many seats, and how to run the session so the group does not wait on one person.|
|/guides/remote-estimation|remote planning poker|Remote planning poker: step by step \| Free Planning Poker|How do you run remote planning poker?|Remote planning poker step by step: send the stories ahead, vote in private, reveal at once, hear highest and lowest first, park what is unclear.|
|/guides/story-points-vs-hours|story points vs hours|Story points vs hours \| Free Planning Poker|Story points vs hours|Story points vs hours: size the backlog in points, quote dates and billable work in hours, and never convert at a fixed rate. What to do instead.|
|/guides/when-a-spread-means-split|when to split a user story|When to split a user story \| Free Planning Poker|When should you split a user story?|A wide spread is information, not a failure. Three signs a user story should be split instead of voted on again, and ways to split it.|
|/glossary|(brand) glossary|Glossary \| Free Planning Poker|Planning poker glossary|Short definitions of the terms a team looks up when it estimates: story points, the Fibonacci sequence, spread, consensus and more.|
|/glossary/planning-poker|what is planning poker|What is planning poker (scrum poker)? \| Free Planning Poker|Planning poker|Planning poker is a team estimation technique: everyone picks a card in private, the cards turn over together, and the team talks about the spread.|
|/glossary/story-points|what are story points|What are story points? Meaning \| Free Planning Poker|Story points|Story points are a unit for the relative effort of a user story, weighing complexity, risk and amount of work instead of hours.|
|/glossary/fibonacci-sequence|fibonacci scrum|Fibonacci in Scrum: the card numbers \| Free Planning Poker|Fibonacci sequence|The Fibonacci sequence is the usual scale of planning poker cards: 1, 2, 3, 5, 8, 13, 21, with gaps that widen as uncertainty grows.|
|/glossary/t-shirt-sizing|t shirt sizing agile|T-shirt sizing in agile estimation \| Free Planning Poker|T-shirt sizing|T-shirt sizing is relative estimation with sizes from XS to XL instead of numbers: fast for a rough first pass, too coarse to commit a sprint to.|
|/glossary/backlog-refinement|what is backlog refinement|What is backlog refinement? \| Free Planning Poker|Backlog refinement|Backlog refinement is the ongoing work of breaking down and defining backlog items until they are small and precise enough to plan.|
|/glossary/sprint-planning|what is sprint planning|What is sprint planning in Scrum? \| Free Planning Poker|Sprint planning|Sprint planning is the Scrum event that starts a sprint by laying out the work to be done in it, planned by the whole team.|
|/glossary/velocity|sprint velocity formula|Sprint velocity: meaning and formula \| Free Planning Poker|Velocity|Velocity is the amount of work a team completes in a sprint, usually counted in story points; it forecasts, it does not grade.|
|/glossary/relative-estimation|relative estimation in agile|Relative estimation in agile \| Free Planning Poker|Relative estimation|Relative estimation sizes work by comparing it with other work the team already knows, instead of predicting hours.|
|/glossary/consensus|planning poker consensus|Consensus in planning poker \| Free Planning Poker|Consensus|In planning poker, consensus means enough agreement to use the estimate, not that every card matches.|
|/glossary/spread|planning poker spread|Spread in planning poker estimates \| Free Planning Poker|Spread|The spread is the range between the lowest and the highest card in a round, and the most useful output of planning poker.|
|/glossary/re-vote|planning poker re-vote|Re-vote in planning poker \| Free Planning Poker|Re-vote|A re-vote is a second round on the same story after the team has discussed the first reveal.|
|/glossary/anchoring|anchoring bias estimation|Anchoring bias in estimation \| Free Planning Poker|Anchoring|Anchoring is the bias in which the first number a group hears pulls later estimates toward it; planning poker hides the cards to avoid it.|
|/blog|(brand) blog|Blog \| Free Planning Poker|Notes on estimating as a team|Articles on running planning poker with a team, and on what changes in Free Planning Poker.|
|/blog/estimate-jira-tickets-with-planning-poker|planning poker jira|Jira planning poker without a plugin \| Free Planning Poker|How to estimate Jira tickets with planning poker|Paste ticket lines or drop the CSV into a room, estimate as a team and copy the values back: an integration adds only write-back.|
|/blog/how-long-should-a-planning-poker-round-take|how long does planning poker take|How long does planning poker take? \| Free Planning Poker|How long should a planning poker round take?|What the timed rounds on Free Planning Poker show about the length of a vote, a time budget to try and how to measure your own team.|
|/blog/how-to-estimate-a-story-you-do-not-understand|how to estimate an unclear user story|How to estimate an unclear user story \| Free Planning Poker|How to estimate a story you do not understand|Do not, yet: a number makes an unclear story look ready, so name what is unknown, split or spike it, and vote on what you learned.|
|/blog/team-never-agrees-on-an-estimate|team cannot agree on story points|Team cannot agree on story points? \| Free Planning Poker|What to do when the team never agrees on an estimate|One stuck story is normal. A team stuck on most of them has a different problem. How often rounds agree, how to end one story and how to find the cause.|
|/blog/is-agile-dead|is agile dead|Is Agile dead? \| Free Planning Poker|Is Agile dead?|The label is tired and its rituals fade, but small batches, fast feedback and sizing together do not: keep the talk that finds hidden work.|
|/blog/why-still-estimate|noestimates|#NoEstimates: why still estimate? \| Free Planning Poker|Why still estimate?|An estimate is worth the conversation it forces, not the number: vote blind once per story and spend five minutes on the widest spread.|
|/vs|(brand) comparisons|Comparisons \| Free Planning Poker|Free Planning Poker compared|The tools teams weigh against this one: for each, one limit as its own page states it, with the day it was read and a link, next to ours.|
|/vs/kollabe|kollabe alternative|Kollabe alternative: Free Planning Poker|Free Planning Poker vs Kollabe|Kollabe is free with no signup for 10 people per room and 4 planning poker meetings a month. Free Planning Poker has neither cap. Every fact dated and linked.|
|/vs/parabol|parabol alternative|Parabol alternative: Free Planning Poker|Free Planning Poker vs Parabol Sprint Poker|Parabol is a meeting suite with Jira, GitHub and GitLab sync, free for 2 teams. Free Planning Poker is one room, no account. Every fact dated and linked.|
|/vs/planitpoker|planitpoker alternative|PlanITpoker alternative: Free Planning Poker|Free Planning Poker vs PlanITpoker|PlanITpoker is free for 7 participants and charges $20 a month for more. Free Planning Poker seats 30 for nothing. Every fact dated and linked to its source.|
|/vs/planning-poker-online|planning poker online alternative|Planning Poker Online alternative: Free Planning Poker|Free Planning Poker vs Planning Poker Online|Planning Poker Online caps a free game at 9 rounds and 5 issues and sells history. Free Planning Poker has no cap. Every fact dated and linked.|
|/vs/planningpoker-live|planningpoker.live alternative|PlanningPoker.live alternative: Free Planning Poker|Free Planning Poker vs PlanningPoker.live|PlanningPoker.live is open source with no signup, but creating a room costs a credit. Free Planning Poker has no credits. Every fact dated and linked.|
|/vs/scrumpokerplay|scrumpokerplay alternative|scrumpokerplay.com alternative: Free Planning Poker|Free Planning Poker vs Scrum Poker Online (scrumpokerplay.com)|Scrum Poker Online (scrumpokerplay.com) is free with no account for 50 people and has chat. Free Planning Poker is open source with no cookie. Dated facts.|
|/vs/theplanningpoker|the planning poker alternative|The Planning Poker alternative: Free Planning Poker|Free Planning Poker vs The Planning Poker|The Planning Poker is free with no account for 30 people and awards titles after a session. Free Planning Poker is open source and sets no cookie. Dated facts.|

## 4. What the ranking pages answer

|phrase|pages read|they answer|done here|
|-|-|-|-|
|planning poker online, scrum poker|planningpokeronline.com, pointingpoker.com, planningpoker.org|how a round goes, no signup, tracker imports, async voting|nothing added: the landing page's words are the owner's, and async voting and tracker sync do not exist|
|planning poker rules, what is planning poker|Mountain Goat Software, Wikipedia, Atlassian blog|who votes, consensus, number of rounds|who votes: a question on /guide; consensus and rounds were there|
|story points|Atlassian, Asana|factors, conversion to hours, Fibonacci|hours: a line and link on /glossary/story-points|
|fibonacci story points|Atlassian, Mountain Goat Software|why the gaps widen, why 20, 40, 100|already answered|
|agile estimation techniques|planningpoker.org, Parabol|three-point, dot voting, bucket system, #NoEstimates|a section on /guides/estimation-methods|
|how to split a user story|Humanizing Work, Agile for All|splitting patterns|a section on /guides/when-a-spread-means-split|
|planning poker cards printable|planningpoker.live|deck, paper size, cutting|already answered|
|{tool} alternative|openplanningpoker.com, estimioo.com|side-by-side facts, when the other tool fits|already answered by /vs/{tool}|

## 5. Other languages
The other five maps keep their phrases. A title they planned over 60 characters is shortened to the phrase, and the H1 keeps the long form.

## 6. Missing pages
Ideas, not part of this change: an English glossary entry for Magic Estimation (the other maps ask for it too); a page on converting story points to days (AC "story points to days").
