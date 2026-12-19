# Article: How to estimate Jira tickets with planning poker

Record of the topic and research behind `apps/site/src/content/blog/estimate-jira-tickets-with-planning-poker.mdx`, as `.claude/skills/basalt-site/references/article.md` asks. Searched and read on 2026-12-19 with `agw web search` and `agw web read`. The tracker help pages behind the menu names and the Linear caps were read in full; the competitors' results below are search snippets, not read pages, and are candidates, not verified facts. The figures the post uses are in `apps/site/src/data/posts/estimate-jira-tickets-with-planning-poker.json`, each with its source and day. No search volume was available or is claimed.

## Candidate titles

|Title|Phrasings searched|
|-|-|
|How to estimate Jira tickets with planning poker|"estimate jira tickets planning poker", "import jira csv planning poker", "planning poker jira csv export"|
|Planning poker with a Jira CSV export|"import jira csv planning poker", "planning poker csv import backlog"|
|Planning poker for Linear, GitHub and Azure DevOps|"planning poker linear github azure devops", "planning poker azure devops export"|
|Does planning poker need a Jira plugin?|"planning poker jira plugin alternative", "estimate jira tickets planning poker"|

## What the top results argue

- **"estimate jira tickets planning poker".** The top hits are tools with an integration: PlanningPoker.live ("set up an integration with JIRA"), Appfire's Planning Poker for Jira, Easy Agile TeamRhythm and Atlassian Marketplace apps. They argue for a plugin that lives inside Jira.
- **"import jira csv planning poker".** planningpoker.com and Mountain Goat's Planning Poker document a CSV or XML import. Nextretro (2026-10-09) says to export a Jira search to CSV, estimate in its room and write story points back to Jira. Cosmovex offers a free paste and a paid CSV import.
- **"planning poker linear github azure devops".** Kollabe and open-source projects list integrations with all four trackers; the results name the connection, not the CSV route.

## The gap

Most results promise a plugin or a sync. A few describe the CSV route, and those pair it with a write-back of their own. In the snippets read, none argues that a team can skip the integration and says where the line is. The post takes that side: a paste or the tracker's export brings tickets in, the team estimates, the summary copies back. It then names the counter-case, a team that estimates hundreds of tickets a sprint or must keep a field in step with no human step, and links the three published comparison pages.

## Chosen

"How to estimate Jira tickets with planning poker" (8 words): it holds the phrase of the first search, and the first paragraph answers it.

## What v9 does and does not do

The post claims only what the code and docs state:

- Paste: `packages/room-core/src/paste.ts:4`; the CSV export of four trackers: `packages/room-core/src/csv.ts:7-10`; the 200-topic queue and the 5 MB file: `apps/site/src/content/docs/topics.md:22-24`.
- The summary copies as Markdown or exports as CSV: `apps/site/src/content/docs/summary.md:22`, `apps/api/src/http/history.format.ts`.
- No write-back: `topics.md:10-11`, `docs/v9/ARCHITECTURE.md` ("Built for what comes next"), `content/vs/kollabe.md`.

## Facts read on the day

|Tracker|Menu name, as its help page words it|
|-|-|
|Jira|"Export CSV - all fields" (Atlassian Support, "Export issues from Jira cloud in CSV format")|
|Linear|"Export issues as CSV…"; 250 issues for members, 2,000 for admins (Linear Docs, "Exporting Data")|
|GitHub Projects|"Export view data", a .tsv file (GitHub Docs, "Exporting your project data")|
|Azure DevOps|"Export to CSV" from a query (Microsoft Learn, "Send an email with work items")|

## Known limits

- The summary's Markdown and CSV list a topic's title and, for a pasted link, its link, and leave out the ticket key (`history.format.ts`: `SUMMARY_CSV_COLUMNS`, `markdownOfSummary`). The post says so and tells the reader to keep titles searchable.
- The two sample blocks in the post are illustrations of the format, not exports of a real room.
- The three comparison rows read the tools' pages on the days `content/vs/*.md` records, not on the day of this post.
