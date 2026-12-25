# The guide as eight chapters

What `/guide` is built to do since 2026-12-22, and where each of its claims comes from. The owner asked for "more rich, nice ... rendering, more of an individual experience" that is "really written for humans"; two earlier versions read as text-heavy and flat to him. How it is built: `docs/site-content.md`, The guides.

## The chapters

One story runs through all of them: a team of seven estimates "Checkout: pay with a saved card" and plays 3, 5, 5, 5, 8, 8, 13. The 13 thought the team would store card numbers itself.

| Chapter | The reader | Made of |
|-|-|-|
| 1 Try a round | plays one round against three of the team | the landing page's game, loaded on touch |
| 2 How a round runs | scrolls five steps beside one table that changes | `SiteStory`, `packages/table` on frames played at build |
| 3 Why cards stay hidden | switches to a round where somebody said "5" | radio buttons and `:has()`, no script |
| 4 What a spread tells you | reads three shapes, each with one next move | rows of cards with the votes above |
| 5 Which cards to use | sees each card's place on the scale and how often it is picked | the Fibonacci cards at their distance, three other decks |
| 6 Points, hours, dates | follows two lines from points left to sprints left | a table, a drawn range |
| 7 When it goes wrong | looks up a sentence | eight rows |
| 8 Your first session | copies the sheet | `SiteCodeBlock` with its action |

The history, the study, the questions and the sources are folded under Background.

## Claims

- Our own figures (the median round, agreement by number of voters, the share of each card) are `src/data/figures.json`. The two charts print the period they were counted over; the median and the number of rounds in the text do not.
- The story, the votes after "that's a five" and the dates (84 points, 18 to 24 a sprint) are made up, and the page says so where a picture could read as data.
- Every other claim links its source in the text; all were read on 2026-12-22.
- The wheel: Tversky and Kahneman 1974 give median answers of 25 and 45 percent for starting points of 10 and 65.

## Decided

- The bots vote 3, 5 and 13 whatever the visitor picks, because later chapters explain that 13. On the landing page they vote near the visitor.
- Chapter 3's switch says who spoke ("Nobody said a number", "Mara said 5"): both pictures show the cards turned, so "hidden" would name neither.
- The three shapes stand side by side, not behind tabs: comparing them is the point.
- The owner's measure is 1,400 to 1,700 words in all. `test/guide.site.test.ts` holds the English text, sources apart, to 1,000 to 1,350; the stages and the questions add about 350.
- Chapter 2 is one table that stays in view and changes with the step. Where the steps stack (reduced motion, no scroll timelines, a phone), each shows the same cards in one row on felt with the names under them (on a phone the lowest and the highest), beside its text: a whole table is unreadable at that height.
- Friederike-Charlotte is named in full once, in chapter 1; every plate says Friederike.
- Every language is the same page: `pillar/<locale>/guide.md` and `src/strings.guide.<locale>.ts`; its chapters and parts carry the English ids.
