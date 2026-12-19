# Article: Story points vs hours

Record of the topic and research behind `apps/site/src/content/blog/story-points-vs-hours.mdx`, as `.claude/skills/basalt-site/references/article.md` asks. Read on 2026-12-19. Search results are candidates, not verified facts; the figures the post uses are in `apps/site/src/data/posts/story-points-vs-hours.json`, each with its source. No search volume was available or is claimed.

## Candidate titles

|Title|Phrasings searched (`agw web search`)|
|-|-|
|Story points vs hours|"story points vs hours", "story points vs hours estimation", "story points vs hours stakeholders dates"|
|Should we estimate in hours?|"should we estimate in hours or story points"|
|Why use story points instead of hours?|"why story points instead of hours"|
|Are story points worth it?|read through `agw research` on the accuracy evidence|

Three runs of `agw research` read the primary pages: what Cohn, Atlassian, Scrum.org and Jeffries argue, the experiments on estimate accuracy, and velocity forecasting with answers for stakeholders who want dates.

## What the top results argue

- **Story points vs hours.** Atlassian, monday.com, Asana, Wrike, LinkedIn's LinearB, actiTIME and Agilemania (2021 to 2026) all give the same answer: points measure relative effort, complexity and risk, hours measure time, and points are better for teams. actiTIME is the one result that names when hours work better.
- **The experts.** Mike Cohn (2022-11-23): never equate a point with a fixed number of hours. Atlassian: "Hours still have their place" for budgets, contracts and fixed dates. Barry Overeem, Scrum.org (2017-12-18): Scrum does not require points, and time estimates "uphold the illusion of accuracy and predictability". Ron Jeffries (2019-05-23): avoid estimates where you can, in points or time.

## The gap

The top results are explainers that assert points are better and cite no evidence. None says that the one randomized experiment found hours more accurate (Jørgensen and Escott, 2022), and none separates the unit of a task from the unit of a story. The post takes the evidence as it is: hours suit a task one person finishes this week, points are not more accurate, and their case is a shared size and a forecast from the team's own history. The counter-case is the stakeholder who wants a date.

## Chosen

"Story points vs hours" (4 words), the plan's title.

## Known limits of the evidence

- Jørgensen and Escott: the abstract reports the direction (relative estimates less accurate and slower, and developer-dependent), not an effect size. Its first experiment had 102 professional software developers, randomly allocated to story points or work-hours (read 2026-12-19, the abstract).
- The 55-project study (HICSS 2016 manuscript): the page read does not state its authors, so the post names it by title. Its text says the data came from nine organizations (read 2026-12-19, the abstract and section 2). It finds throughput (story counts) "essentially identical" to velocity, with large uncertainty bands.
- The worked example (Ana, Ben, the sprint velocities) is invented and says so in the data file and the caption.
- The Atlassian page shows no publication date; the post cites it by the day it was read.
