The concept forces a choice before the build. Without it the page is the first idea, and the first idea is everyone's. It goes under `## Concept` in the page's record (`docs/design/landing.md` for the home page).

## Three theses

A thesis is one claim the whole page argues, taken from the brief's promise and proof objects. Write three. They differ in two things:

1. **What they claim**: three different reasons to choose the product (what it already does, what it prevents, what it costs you), not one claim in three wordings.
2. **How the first screen is composed**: where the product sits, how large, and which element is the bold one.

Two theses whose first screens share a composition count as one: describe each composition in one line; two equal lines mean you write a third thesis again.

For each thesis write: the claim in one sentence, the headline to start from, which proof object carries the first screen, the hero pattern from `references/patterns.md`, the one bold element, and the two sketches.

## Two sketches per thesis

An ASCII first screen at 1440 (about 72 characters wide) and at 390 (about 28), each showing only what is above the fold: 900 px and 844 px tall. Label every box with what it holds, never "image" or "lorem". The product box is drawn at its real share of the screen.

```text
1440: thesis A, the product is already built
+----------------------------------------------------------------------+
| logo   Docs  Parts  Changelog  GitHub               [Copy the prompt] |
|                                                                      |
|         Everything around your data is already built.               |
|     Shell, tables, charts and chat for React, held by lint.          |
|           [Copy the prompt]   Install command   Live demo            |
|                                                                      |
|  +----------------------------------------------------------------+  |
|  | the dashboard capture, light scheme, bleeding off the fold     |  |
|  | nav rail | KPI cards | revenue chart | orders table            |  |
```

```text
390: thesis A
+----------------------------+
| logo              [Menu]   |
| Everything around your     |
| data is already built.     |
| Shell, tables, charts...   |
| [Copy the prompt]          |
| +------------------------+ |
| | the dashboard as phone | |
| | cards, cut by the fold | |
```

## Refused

- **The skeleton** "text left, small picture right, three equal cards": it is the default, and the rubric caps it.
- A first screen without the real product: a text-only or wireframe hero, a diagram, an illustration, a stock picture.
- A sketch whose product box is smaller than half of what is above the fold at 1440, unless the product itself is the action (a tool the visitor uses in the hero).

## Choosing

Pick the thesis whose first screen shows the strongest proof object the product has today, and write the reason in one line. Keep the other two in the file: they are the next round's variants. Build two or three only when the user asked for variants: each at its own route (`/lab/a`, `/lab/b`), chosen by the blind pairwise test in `references/critique.md`, never by your own preference.
