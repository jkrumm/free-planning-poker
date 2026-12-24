---
source: basalt-ui
description: Imports, primitives and layout — the laws every basalt-ui file obeys.
paths:
  - 'apps/room/src/**'
  - 'arena/entries/table-fable/**'
  - 'arena/entries/table-fable-chart/**'
  - 'arena/entries/table-fable-dash/**'
  - 'packages/table/src/**'
---

# Basalt UI

Compose the shipped surface; each bullet names the lint id or type that holds it.

## Imports

- Import a primitive from `basalt-ui/ui/<name>`; never `@base-ui/react`, Radix, cmdk, sonner, streamdown or tailwind-merge. [lint:import-boundary]
- Compose classes with `cn()` from `basalt-ui/core/cn`; a chart kind, a table and a command palette come from their basalt subpath, never the library under them. [lint:import-boundary]
- A hook that owns a stream or a client is created outside the hook and passed in: `useChat({ chat })`. [lint:import-boundary]

## Primitives

- Use the primitive for a control, a checkable input, a heading and a table; never the raw element. A non-modal panel that `Peek` and `Dock` cannot be (an app with its own shell) is `<dialog open aria-modal="false">`. An `h2` to `h6` of long-form text may be raw among the children of `Prose`, `ArticleLayout` (not with `body="sections"`) or `SiteArticle`, also in a component of the same file rendered there. [lint:primitive-bypass]
- A static table is the table primitive, or `StaticTable` for an author's rows passed as data; data a reader works with is `DataTable`; hand-drawn chart marks are a chart kind. [lint:primitive-bypass]
- A surface the app draws itself (a game table, a seating plan) lives in one directory listed under `bespoke` in `.basalt/manifest.json`, then `basalt-ui sync`; there a mark is placed from state through a custom property a class reads (`style={vars({ '--x': … })}`, `vars` from `basalt-ui/core/cn`, or the literal `style={{ '--x': … }}`; a spread of any other call and a local helper's return are refused) with `left-(--x)`, or drawn as SVG, a chart package no kind covers (a trading canvas on lightweight-charts) may be imported, a stylesheet may paint a background, border, outline or shadow with a status, chart or brand token, mix the app's own custom properties in `color-mix`, declare its own `--color-*`, `--radius-*` and `--font-*` names (the linter does not scope them, so declare them on the editor's selector, never `:root` or `@theme`), size a grid track by a length, place by `inset`/`top`/`left` lengths and layer a `box-shadow` by lengths, and every other rule still runs except `require-static-classes` (a CSS-module member is no static class: the stylesheet sets the ink), so an inline `left`, a raw control or a hex still fails. [lint:primitive-bypass]
- A scroll region is the scroll primitive, or the page owns the scroll; never a raw overflow box. [lint:raw-scroll]
- A button, heading, nav item or tab is words, with its icon in the `icon` prop where the part has one (a `FormAction`, a nav item) and as the leading child of a `Button`; never an emoji or pictograph as its text. [lint:emoji-chrome]
- A control does what it says: give a link its target and a handler its action, or leave the control out; never `href="#"` or an empty `onClick`/`onSelect`. [lint:inert-control]
- A control's name on hover is `Tooltip` (one line on an icon), `RichTooltip` or `Popover` (more); never a native `title` attribute on a button, link or input: no key, a 1.5 s delay, no touch. `title` stays a heading prop on `Alert`, `PageBar` and the cards. [lint:native-title]
- An icon prop takes any component with the `IconComponent` shape; the recommended set is `lucide-react`, passed as its component (`icon={Users}`). [type:IconComponent]
- A figure, date or list a reader sees goes through `useFormat()` (`createFormat` outside React); never `Intl`, `toFixed`, `toLocaleString` or a date library's format call. [lint:format-home]
- With two or more manifest `locales`, every visible word comes from the app's catalogue, in a declaration's label too; never a literal. A `site` root has no catalogue: its words sit in the `.ts` modules named in manifest `wordModules`. [lint:label-literal]
- A link prop takes `LinkHref`; install `routerDefaults().link` once on `BasaltProvider link`, never per prop; without it a target is a plain anchor. [type:LinkComponent]

## Layout

- Key layout on the container (`@narrow:`, `@regular:`, `@wide:`), never on the viewport or a media query. [lint:viewport-keyed]
- Chrome follows `useSizeClass()`; page layout follows its container. [type:SizeClass]
- A numeric container query is a named size; a fixed child width is the parent's job. [lint:tw-off-law]

## Waivers and gates

- A waiver is `// oxlint-disable-next-line basalt/<id> -- <why>` on the line; a file-level waiver exists only for the deep-render paths the manifest declares. Every waiver and seam use (own cell, custom marks or series, own frame content, a hand-built card frame, custom field, filter slot, shell entry, declared control kind, form control, a tree row's own icon, badge or trailing) is a line of `.basalt/record.txt` that review reads, with no ceiling: use one only where no shipped part fits, then run `basalt-ui lint --stats` and commit the file (`sync --check` fails while it is stale). `.basalt/baseline.json` holds what an app had when it adopted the guards and only goes down: never write one to pass your own code, and after fixing a held finding run `lint --stats` and commit it; after a `git mv` of a file that holds findings run `lint --stats --rename <old>=<new>`. [lint:waiver-needs-reason]
- A defect in basalt-ui (a documented export missing, or a rule refusing a legitimate shape) goes to its tracker, never a local patch. Until it is fixed, a waiver is the only workaround, and only where no shipped part or seam fits: its reason names the Issue that reports the gap, `upstream:<id>` (blaming basalt-ui with no id is a finding); a comment or DESIGN.md deviation takes the same mark. `doctor` check 15 matches it against the installed release notes: fixed in that release it passes with a line, from the next release on it fails (drop it, or report the rest anew and cite that id); a waiver that suppresses nothing fails at once. [lint:waiver-needs-reason]
- A waiver of a `basalt/*` rule ends its reason in `upstream:<id>` (the Issue that reports the gap) or in the closing words no basalt-ui gap (the case is local to the app); the factory counts exactly these two marks. [lint:waiver-needs-mark]

not guarded:

- Icons draw at 16 px (`size-icon`) with the 1.5 px stroke of the shipped glyphs: `<LucideProvider size={16} strokeWidth={1.5} absoluteStrokeWidth>` once at each React root, which the `init` root templates mount; keep it when you edit the root.
- Run `basalt-ui docs <Name>` before guessing an import or a prop (`basalt-ui parts --json` lists every part); a type a signature names is asked with `basalt-ui docs <Type>`, never read in `dist`. Where no part fits, climb the ladder (`basalt-design`, `references/ladder.md`): a shipped part, a typed seam, a frame built from the card parts, then a report that names what you built in its place. A recipe in `docs/recipes/` often covers the step; never a local copy of a part.
- Never `shadcn add` a primitive basalt ships; to change one, eject it with `basalt-ui eject <name> --reason`.
- Run `bun run check` before reporting done; the editor hook is a floor, not the gate.
- A field names its `autoComplete` token and a numeric one its `inputMode`; its schema uses `validators.onDynamic` to validate on blur, on submit and on every change after a submit.
