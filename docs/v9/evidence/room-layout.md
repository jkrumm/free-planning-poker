# The room's layout matrix (row v9-room-layout)

The owner's third verdict on the room (`room-verdict-3.md`, notes 1, 5, 6 and 10, open choice 3: "yes, and broader") asked for a room laid out on purpose for every viewport and round state, panel open or closed, instead of one patch per size. This page holds the rule, the matrix it is checked against, a shot per viewport and state, and the decision on where the round's bar stands on a desktop.

## The rule

One rule from 700 px of the room's width, one frame below it.

1. **Below 700 px, and a phone on its side** (a window at most 430 px high and at most 932 px wide), the room is the phone frame: the bar, the strip, the felt in a box of its own, the dock with the hand and the action bar (`shell/phone-frame.tsx`). Its People, Result, Topics and Insights are the Room sheet. There is no rail.
2. **From 700 px** the stage is the room's box less the rail (56 px), a panel that pushes (from 1280 px) and the 16 px padding. In it stand two columns:
   - the **table column**: the felt, and the hand under it (the table's `felt` and `dock` parts);
   - the **round's column**, 360 px (the width the whole table gave its result column on a laptop, so the card keeps four names beside a count): the round's bar (topic, timer, who has voted, the steps the felt does not hold) over the result or Votes card (the table's `card` part), which scrolls inside itself when it is longer than the column.
   Both columns are as high as the window under the bar. The felt takes what the hand leaves, standing at most twice as high as wide; it lies (a stadium wider than high) where its box is at least 1.25 times as wide as high and its seats fit lying, and stands otherwise. A room whose seats need more height than the window has (16 seats and more in a narrow felt) gives the felt that height and the page scrolls: 3 to 9 players are the room's design point (`UX.md`, Layout by size).
3. **Under 680 px of stage** (a 304 px felt, the gap and the column; a window 700 to 767 px wide, which no device of the matrix has) the round's column stands under the hand instead of beside it, and the page scrolls to it.
4. **The panel** pushes the stage from 1280 px and lies over it below, as before (`panel-rail/panel-store.ts`). A panel never narrows the stage under 688 px (720 px of room less the padding; `clampWidth`), so the two columns stay two columns and the card keeps its place, its top and its width when a panel opens or closes: only the table column gives the panel its width.

The per-size branches this replaces: the whole table with its result inside its own box from 1100 px (`table-stage.tsx`, `Whole`), the side table of a tablet on its side between 800 and 1100 px (`side-table.tsx`, `asideOf`), and the whole table's narrow layout with the result as a short frame under the felt between 700 and 800 px. Opening a panel at 1280 px moved the stage from the first to the third, which was note 10's jump.

## The desktop's round bar (note 6)

**Decided: the round's bar stands at the head of the round's column, above the result or Votes card, on every stage from 700 px.** Revert: mount the round's docks after the stage instead of into its column (`TableStage`).

Both places, shot at 1280 by 800, nine voting:

| Under the table (master before this row) | Above the card (this row) |
|-|-|
| ![The bar under the table](room-layout/bar-under-table-1280.png) | ![The bar above the card](../../../apps/room/test/ui/baselines/round--voting-9--1280--light.png) |

Why above the card: under the table the bar took 176 px of every window's height from the felt, which is what pushed it below the window's edge with a panel open at 1280 by 800 (66 to 98 px out) and made the page scroll at 1024 by 768. In the column it costs the felt nothing, it stands within reach of the result it belongs to, and it is the same bar on a tablet and a desktop. On a tablet on its side it replaces the wide card under the felt that note 1 called horrible.

## The matrix

The viewports, the round's three states (people vote, the cards are up, the room has decided) and the panel closed and open. The interface harness holds each cell (`apps/room/test/ui/layout.ui.ts`): the page does not scroll and every control of the round is inside the window; the felt, the hand, the round's bar, the card and a pushing panel lie apart; and opening and closing the People panel leaves the card where it was. A panel that lies over the stage (under 1280 px) is a layer, as a sheet is, and is no part of the overlap check.

| Viewport | Frame | Table column | Round's column | Panel |
|-|-|-|-|-|
| 360 by 640 | phone | felt between strip and dock; hand in the dock | the strip holds the topic and the count; the result is the Room sheet | none (Room sheet) |
| 390 by 844 | phone | as 360 | as 360 | none (Room sheet) |
| 844 by 390 (phone on its side) | phone, dock as a column at the end | felt beside the dock column | as 360 | none (Room sheet) |
| 768 by 1024 (iPad Mini upright) | stage 680 px | standing felt 304 px wide, hand under it | beside: bar over card | floats over the stage |
| 1024 by 768 (iPad Mini on its side) | stage 936 px | standing felt, hand under it | beside | floats over the stage |
| 820 by 1180 (iPad upright) | stage 732 px | standing felt, hand under it | beside | floats over the stage |
| 1180 by 820 (iPad on its side) | stage 1092 px | felt, hand under it | beside | floats over the stage |
| 1280 by 800 | stage 1192 px, 792 with a panel | lying felt, standing with a panel | beside | pushes |
| 1440 by 900 | stage 1352 px, 952 with a panel | lying felt | beside | pushes |
| 1920 by 1080 | stage 1832 px, 1432 with a panel | lying felt | beside | pushes |

Every cell holds in every state; none needs an exception.

### Red before the change

The harness's cases at master `63dfc8f9` (`make ui-shots STATES=lobby--not-found`, which runs every case of `layout.ui.ts` without the comparison run's stop after ten failures): 15 of 30 cases failed, every one from 700 px except the iPads on their side.

| Viewport | Voting | Revealed | Decided |
|-|-|-|-|
| phones (3) | holds | holds | holds |
| 768 by 1024, 820 by 1180 | no card while people vote | the result is a frame inside the table's box, under the felt | as revealed |
| 1024 by 768, 1180 by 820 | holds | holds | holds |
| 1280 by 800, 1440 by 900, 1920 by 1080 | the Votes card is inside the table's box | the result is a column inside the table's box | as revealed |

### Green after the change

All 30 cells hold (the whole `make ui-shots-update`, 879 cases passed), and the phone cells hold one inline step of 12 px along the bar, the strip, the dock and the Room sheet (note 5; the sheet's head and body stood at 16 px before).

### What else moved

- **The connection's notice** lies over the table column only: from 700 px it ends 16 px before the round's column, so a lost connection never covers the round's topic.
- **The round's number stands once** where the bar and the card are both on screen: on the card ("Round 1" under Votes or Result); the bar keeps it for a screen reader only. The phone's strip shows none.
- **The hand no longer repeats the outcome**: after the reveal the dock part draws the cards to decide on and nothing else; the felt says how the round came out.

### Trade-offs left open

- **768 by 1024**: the felt is 304 px wide beside the 360 px column, so its cards are small. A wider felt needs a column narrower than 360 px, where the Votes card clips a name list unless its names column narrows on every width (`packages/table`, the table's look, outside this row).
- **1800 px and wider**: the round's column ends well above the window's foot, and the felt's top lies about 60 px under the column's first card.

### Design review

`basalt-design-reviewer` on the three states (`ui-shots/design-review`, 1800 by 1200 and 390 by 844, light and dark): no P0. Scores 48 (voting), 49 (revealed), 59 (decided). Its P1s are none of this row's frame: the vote meter fills by seat order; the phone's "8/9" and "4 of 8" carry no noun; the topic is cut on the phone's strip; the count and the average stand both on the felt and in the card; the result rows carry a coloured stripe. The keys finding on the Votes card is basalt-ui issue_6353.

## Shots

One per viewport and state, panel closed, light, English: the baselines of the interface harness (`apps/room/test/ui/baselines`, case `round--<state>--<width>--light`).

| Viewport | Voting | Revealed | Decided |
|-|-|-|-|
| 360 by 640 | ![Voting at 360 by 640](../../../apps/room/test/ui/baselines/round--voting-9--360--light.png) | ![Revealed at 360 by 640](../../../apps/room/test/ui/baselines/round--revealed--360--light.png) | ![Decided at 360 by 640](../../../apps/room/test/ui/baselines/round--decided--360--light.png) |
| 390 by 844 | ![Voting at 390 by 844](../../../apps/room/test/ui/baselines/round--voting-9--390--light.png) | ![Revealed at 390 by 844](../../../apps/room/test/ui/baselines/round--revealed--390--light.png) | ![Decided at 390 by 844](../../../apps/room/test/ui/baselines/round--decided--390--light.png) |
| 844 by 390 | ![Voting at 844 by 390](../../../apps/room/test/ui/baselines/round--voting-9--844--light.png) | ![Revealed at 844 by 390](../../../apps/room/test/ui/baselines/round--revealed--844--light.png) | ![Decided at 844 by 390](../../../apps/room/test/ui/baselines/round--decided--844--light.png) |
| 768 by 1024 | ![Voting at 768 by 1024](../../../apps/room/test/ui/baselines/round--voting-9--768--light.png) | ![Revealed at 768 by 1024](../../../apps/room/test/ui/baselines/round--revealed--768--light.png) | ![Decided at 768 by 1024](../../../apps/room/test/ui/baselines/round--decided--768--light.png) |
| 1024 by 768 | ![Voting at 1024 by 768](../../../apps/room/test/ui/baselines/round--voting-9--1024--light.png) | ![Revealed at 1024 by 768](../../../apps/room/test/ui/baselines/round--revealed--1024--light.png) | ![Decided at 1024 by 768](../../../apps/room/test/ui/baselines/round--decided--1024--light.png) |
| 820 by 1180 | ![Voting at 820 by 1180](../../../apps/room/test/ui/baselines/round--voting-9--820--light.png) | ![Revealed at 820 by 1180](../../../apps/room/test/ui/baselines/round--revealed--820--light.png) | ![Decided at 820 by 1180](../../../apps/room/test/ui/baselines/round--decided--820--light.png) |
| 1180 by 820 | ![Voting at 1180 by 820](../../../apps/room/test/ui/baselines/round--voting-9--1180--light.png) | ![Revealed at 1180 by 820](../../../apps/room/test/ui/baselines/round--revealed--1180--light.png) | ![Decided at 1180 by 820](../../../apps/room/test/ui/baselines/round--decided--1180--light.png) |
| 1280 by 800 | ![Voting at 1280 by 800](../../../apps/room/test/ui/baselines/round--voting-9--1280--light.png) | ![Revealed at 1280 by 800](../../../apps/room/test/ui/baselines/round--revealed--1280--light.png) | ![Decided at 1280 by 800](../../../apps/room/test/ui/baselines/round--decided--1280--light.png) |
| 1440 by 900 | ![Voting at 1440 by 900](../../../apps/room/test/ui/baselines/round--voting-9--1440--light.png) | ![Revealed at 1440 by 900](../../../apps/room/test/ui/baselines/round--revealed--1440--light.png) | ![Decided at 1440 by 900](../../../apps/room/test/ui/baselines/round--decided--1440--light.png) |
| 1920 by 1080 | ![Voting at 1920 by 1080](../../../apps/room/test/ui/baselines/round--voting-9--1920--light.png) | ![Revealed at 1920 by 1080](../../../apps/room/test/ui/baselines/round--revealed--1920--light.png) | ![Decided at 1920 by 1080](../../../apps/room/test/ui/baselines/round--decided--1920--light.png) |
