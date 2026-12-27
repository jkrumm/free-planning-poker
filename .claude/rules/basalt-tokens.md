---
source: basalt-ui
description: Color, scheme and spacing — every value is a token, never a literal.
paths:
  - 'apps/room/src/**'
  - 'apps/site/src/**'
  - 'arena/entries/table-fable/**'
  - 'arena/entries/table-fable-chart/**'
  - 'arena/entries/table-fable-dash/**'
  - 'packages/table/src/**'
---

# Basalt Tokens

Every value is a token and the palette is derived, never authored; each bullet names what holds it.

## Color

- Text takes one ink, and size and weight carry emphasis; never a gradient clipped to the text, save one marketing wordmark as `ink-fall` of `basalt-ui/static`. The check reads class names and style objects, not a stylesheet. [lint:gradient-text]
- A surface role is never a text color (`text-muted`, `text-card`, `text-background`): secondary text is `text-muted-foreground`. [lint:tw-off-law]
- Write no hex, `rgb()`, `hsl()` or `oklch()` literal; use a `BASALT.*` token, `alpha(BASALT.x, n)` or the app's series file, inside a longer CSS string (`1px solid #000`) too. [lint:color-literal] [lint:short-hex]
- A brand fill and its ink come from `Button` variant primary or `Status` in app code; `on-brand` is bridge-only. Never `text-white` or `text-black`. [lint:fixed-color]
- Never fork a color with `dark:`; tokens switch per scheme, so add the token. [lint:dark-fork]
- A status color is a fill or a tone prop, never text; text takes `text-good` or `text-brand`. [lint:status-fill-as-text]
- App code takes color from the status components, never an arbitrary or raw color class. [lint:tw-off-law]
- A series color is a `{ light, dark }` pair, authored once in the series file. It is a fill, never text: a figure wears its hue through the `series` prop of `StatCard`, `StatCell` or a `SiteFacts` fact, which reads the generated `--basalt-<group>-<key>-ink`. Prose, headings and surfaces stay neutral, and a page shows at most three hues of figures. [type:SeriesColor] [type:StatCellProps] [lint:tw-off-law]

## Spacing and classes

- Spacing is a step on the ladder: integers, and halves below four; never an off-ladder value. A stylesheet writes the same step as `calc(var(--basalt-space) * n)` (`p-4` is `* 4`), never a raw length or another `calc()`; the stylelint preset holds it there. [lint:tw-off-law]
- Stack on a named layer, `z-sticky`, `z-bar`, `z-panel`, `z-chrome`, `z-overlay` or `z-toast` (lowest first; `var(--basalt-z-*)` in a stylesheet), never a number above 3: 0 to 3 is the order inside one part. [lint:tw-off-law]
- Never force a style with the `!` modifier or build a class from an interpolated string; add a variant. [lint:tw-off-law]
- Space siblings with `gap-*` on the parent; margin and `space-*` are not app code. [lint:app-spacing]
- A surface recipe is owned by its component (do not rebuild border, radius or shadow on it), and a pre-mixed token already carries its alpha (use it as it is). [lint:tw-off-law]
- Time motion from the scale: `MOTION_DURATION`, `MOTION_EASE_*`, `MOTION_SPRING` and `staggerDelay` from `basalt-ui/tokens`, `useMotionPreset` from `basalt-ui/motion`, the `duration-fast|base|slow` and `ease-standard|enter|exit` classes or `var(--basalt-dur-*)`; never a number, a `duration-300` or an `ease-in-out`. [lint:motion-literal] [lint:motion-off-scale]

## Waivers

- A waiver ends in `-- <why>`; a bare one is itself a finding. [lint:waiver-needs-reason]

## Scheme

- The scheme is set with `setScheme`, which owns the attribute and the stored choice. [type:setScheme]

not guarded:

- `auto` means the `data-theme` attribute is absent and the system scheme applies; an explicit choice sets the attribute and is stored under the `basalt:scheme` key, unless the app passes `persist={false}` (`setScheme` `{ persist: false }`), which sets the attribute only. Never write either by hand.
- Radius has no knob in 3.0 (four fixed values, `tokens/table.ts`): never override it locally. Density is the `data-density` attribute (`dense`, `normal`, `comfortable`) on `<html>` or a subtree; never set `--basalt-ctl-h` or `--basalt-row-h` by hand. `basalt()` takes no radius, density or fonts option; the three faces ship in `fonts.css`, and an app's own are the `fonts` key of the series file (`sans`, `head`, `mono`), never a `--font-*` or `--basalt-font-*` declaration.
- The reader's density, frame and accent are `data-density`, `data-frame` and `data-accent` on `<html>`, written by `setAppearance` (`basalt-ui`) and offered by `AppearanceSwitcher`; never write them or `basalt:appearance` by hand. An accent works only if the app ships it: a `tokens` output in `.basalt/manifest.json` with the flags `--accents violet,teal`, written by `basalt-ui tokens:css --accents violet,teal --out src/accents.css` and imported after `tokens.css`.
- A token name you did not see in `basalt-ui/tokens` does not exist; read the generated token list before inventing one.
