# Reading of the translations

One section per language (`docs/plan/launch/la-words-*.yaml`). A reader is a model session in a fresh context that wrote none of the text; no native speaker has read it, so the beta marks stay.

## Spanish (2026-12-22)

Scope: the room catalogues, the start page and frame strings, the guide, every guide, article, glossary, comparison and documentation page. Read in Spanish alone first, then beside the English. The first reading was split between two readers (room, start page, guide and documentation; blog, glossary and comparisons), then a further reader took ten pages.

|Reading|Major|Minor|After the fixes|
|-|-|-|-|
|First, room and site frame|69|41|majors fixed|
|First, articles|51|61|majors fixed|
|Second, ten pages|2|12|both majors fixed and confirmed by the same reader|

The second reader took: room catalogues, start page, guide, four guides (decks, large rooms, remote estimation, spread), three blog posts (round length, never agrees, why still estimate). It found no figure, source or date differing from the English and no vosotros form.

Most major errors had two causes: vosotros imperatives among tú, and four guides and two blog posts still translating an earlier English version (other figures, sources and sections). Those six were translated again from the current English.

Minors left open are mostly titles and descriptions that follow the keyword map (`search-words/es.md`) and are shorter than the English.

### Deviations from the page map

- `/es/vs/<tool>`: the description names the tool's own limit from its page instead of the generic "sus límites según su página", so no two comparison pages share one.
- "Entrar en una sala existente", not "Entrar en una sala": the owner's line "Join existing room" (`docs/design/verdicts.md`, v58) keeps its "existing".

### Three lines before and after

|Where|Before|After|
|-|-|-|
|Guide, checklist|Abrid una sala y compartid el enlace|Abre una sala y comparte el enlace|
|Start page, totals|Equipos ágiles de todo el mundo lo adoran|Lo usan equipos ágiles de todo el mundo|
|Documentation, getting started|Cualquier asiento puede revelar, decidir, cambiar los ajustes, sacar un asiento y bloquear la sala.|Cualquiera con asiento puede revelar, decidir, cambiar los ajustes, quitar a alguien y bloquear la sala.|

## Simplified Chinese (2026-12-22)

Major: wrong meaning, fact, figure or core term, or a sentence a native reader cannot follow or would call machine translation. Minor: stiff or awkward.

|reading|scope|major|minor|then|
|-|-|-|-|-|
|1 (two readers, split)|room catalogue, start page, guide, every article|55|98|fixed; six stale pages translated again from the English|
|2|ten pages|13|51|fixed|
|3|ten pages|0|24|fixed|

Reading 2 found major errors, most in the pages translated again after reading 1, so a third fresh reader took ten pages. Its own fixes were not read again.

What reading 1 found beyond wording: four guides (decks, large rooms, remote estimation, spread) and two posts (round length, never agreeing) still carried claims, figures and source dates the English had since dropped. `translation-status.ts` compares links, dates of publication and frontmatter keys, not prose, so it had not seen it.

|before|after|
|-|-|
|远程优先团队没有同地小群体|远程优先的团队则不会有一部分人单独聚在同一个地方 (the sentence left with the page's new translation)|
|它去团队工作的地方找团队。|团队在哪里办公，它就能用到哪里。|
|别让它顶替清晰。|但别拿它代替把故事弄清楚。|
## Brazilian Portuguese (2026-12-22)

|Pass|Scope|Major|Minor|
|-|-|-|-|
|First, room, start page, strings, documentation|everything listed|16|22|
|First, guide, guides, glossary|everything listed|39|34|
|First, blog, comparisons|everything listed|33|28|
|Fact parity against the current English|every content page and site string file|19|10|
|Second reader|ten pages|19|22|
|Third reader|ten pages|5|8|
|Fourth reader|ten pages|1|6|
|Fifth reader|ten pages|1|5|

The major errors of every pass are fixed, and no reader ran after the last fix. The later samples did not reach zero.

What was wrong beyond wording: two blog posts, the remote estimation guide and parts of three other guides translated an older English version, with figures, attributions and sources the English no longer has.

### Three lines before and after

|Where|Before|After|
|-|-|-|
|Start page, features heading|Repleto de recursos|O que a sala faz|
|Start page, open source tile|Rode por conta própria|Hospede você mesmo|
|Blog, spike article|Dê um relógio ao spike|Dê um limite de tempo ao spike|

One memo line is deliberately not taken: "Adorado por times ágeis no mundo todo" stays, because it is the owner's "Loved by agile teams worldwide" (verdict v59) and the memo's "Usado por" would change the claim.

### Deviations from the page map

Titles and descriptions follow `search-words/pt-br.md` exactly. Where the map gives a different H1, the title is the H1 too, because entries have one field for both:

- Guide, large rooms: not "Planning poker com 10 a 30 pessoas".
- Glossary, Fibonacci: not "Sequência de Fibonacci no Scrum".
- Glossary, T-shirt sizes: not "T-shirt sizing: tamanhos de camiseta".
- Documentation index: the H1 reads "Como usar o Free Planning Poker", not "Documentação".
- Start page: the H1 stays the wordmark with "Estime seus story points" under it (verdict v67).


## German (2026-12-22)

Scope: `packages/i18n/locales/*/de.po`, `apps/site/src/strings*.de.ts` and every article under `apps/site/src/content/*/de/`, read without the English and then beside it.

| Pass | Read | Major | Minor |
|-|-|-|-|
| First reader (two, split by area) | everything | 174 | 124 |
| Second reader | ten pages | 17 | 19 |
| Third reader | ten pages | 6 | 29 |
| Fourth reader | ten pages | 6 | 17 |
| Majors-only sweep (two readers) | the 45 files read once | 4 | not asked |
| Fifth reader | ten pages | 2 | 21 |
| Second reader again, after all fixes | its ten pages | 2, then 0 | not asked |

Every major finding was fixed, and most minor ones. The second reader re-read its ten pages at the end and found no major error.

The largest class was not wording: the posts on round length and on never agreeing, and the guides on decks, large rooms, remote estimation and splitting, translated an older English text. They were written again from today's English. The translation check compares dates, links and figures, not prose, so it did not catch this.

Three lines before and after:

| Where | Before | After |
|-|-|-|
| Start page hero | Teile einen Link und plane. | Link teilen, losschätzen. |
| Room, settings | Jeder Kartensatz hat außerdem „?“ und die Pausenkarte. | Jedes Kartenset hat außerdem „?“ und die Pausenkarte. |
| Post on unclear stories | Die Arbeit macht das Teilen. | Was wirklich hilft, ist das Teilen. |

### Deviations from the page map

The map is in `search-words/de.md`, section 3.

| Address | Deviation | Reason |
|-|-|-|
| `/de` | the H1 stays „Schätze deine Story Points“ | the owner's first-screen lines (verdicts v57 to v59) |
| `/de/docs` | title „Dokumentation \| Free Planning Poker“ | a title must not begin with the product name (`apps/site/test/seo.ts`) |
| `/de/guide`, `/de/guides/decks` | „Planning-Poker-…“ with hyphens | German compound spelling |
| `/de/vs/planning-poker-online`, `/scrumpokerplay`, `/theplanningpoker` | „Alternative zu {Tool}: Free Planning Poker“ | „{Tool}-Alternative“ does not work for a name of several words |
| `/de/vs/planningpoker-live`, `/scrumpokerplay`, `/theplanningpoker` | the description names no „Preise“ | the page compares no price |
| `/de/glossary/anchoring` | „… alle anderen mitzieht“ | a reader's correction: „zieht“ lacks a direction |
| `/de/blog/team-never-agrees-on-an-estimate` | „… und bei vielen die Ursache finden“ | a reader's correction of the word order |
| `/de/blog/how-to-estimate-a-story-you-do-not-understand` | „… Story teilen oder Spike einplanen …“ | a reader's correction: a bare noun stood in a list of verbs |

## French (2026-12-22)

Read by language models standing in for native readers. No person who speaks French has read it.

|Pass|What was read|Major|Minor|
|-|-|-|-|
|1, three readers|the room's catalogues, the site's strings, the guide, documentation, guide pages, glossary, blog, comparisons|181|61|
|2, fresh|ten pages|23|26|
|3, fresh|ten pages, the retranslated ones among them|30|22|
|4, fresh, strict weight|ten pages|7|28|
|5, fresh, strict weight|the same ten pages|1|10|

Every major error of each pass was fixed. The strict weight of passes 4 and 5 counts only grammar, spelling, wrong or unintelligible meaning, a differing fact and a sentence that is not French; a phrasing a reader would only write better is minor. No pass read the text again after the last fix, and a further fresh reader may still name one.

Besides single lines, six pages followed an English text that had since been rewritten, so they were translated again: the guide pages on decks, large rooms, remote estimation and splitting, and the posts on round length and disagreement.

|Before|After|
|-|-|
|Partagez un lien et planifiez.|Partagez un lien et estimez.|
|une intégration n’ajoute que la réécriture.|une intégration n’ajoute que le renvoi automatique des valeurs.|
|Atlassian indique que la plupart des équipes ont besoin d’environ 30 minutes|Une heure suffit après la première séance d’affinage, qui peut en demander deux|

### Page map

Every address of `search-words/fr.md`, section Page map, has its title and description in the build. One deviation: `/fr` keeps the owner's first screen (the name and "Estimez vos story points", design verdict v57) instead of the map's H1; its title and description follow the map.
