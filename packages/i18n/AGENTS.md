# packages/i18n

The languages and the message catalogues, in a package of their own so the site reads them too (rule `strings.md`). The tool is Lingui 6: Paraglide JS lost the spike of `v9-room-plain` because every message function holds all its languages, so a language cannot be its own chunk and the entry grows with each (`docs/v9/research/r24-i18n.md`; the byte table is in that pull request).

## Where things are

| Path | Holds |
|-|-|
| `src/languages.ts` | `LANGUAGES` (six entries; `complete` marks what the message check enforces, all of them), `pickLanguage` (stored choice, then the browser's, then English) |
| `src/activate.ts` | loads a language's catalogue files and activates it on an `i18n` instance |
| `lingui.config.ts` | the catalogues: `locales/<feature>/<language>.po` for each `apps/room/src/features/<feature>`, `locales/app` for the rest |
| `locales/` | the catalogue files, committed; English is the source and all six are complete; the fixed terms are in `docs/v9/glossary-i18n.md` |
| `scripts/messages.ts` | the message check, run by `make check-fast`; its planted-fault tests (`messages.planted.test.ts`) run in `make check` |

## Adding a message

1. Write it in the component: `const { t } = useLingui()` (from `@lingui/react/macro`), then ``t`Reveal cards` ``; a count is `plural(n, { one: '# vote', other: '# votes' })` from `@lingui/core/macro`; a message outside a component is ``msg`...` `` read with `i18n._(descriptor)`.
2. `bun run i18n` (extract, with `--clean`): it writes the new message into every language's file of that feature.
3. Fill `msgstr` in `de.po`, `es.po`, `fr.po`, `zh.po` and `pt-BR.po` (rule `strings.md` has the plural categories). The message check fails on an empty translation and on a catalogue that extraction would change.

A feature directory a row creates gets its own catalogue files at the next extraction; no configuration changes. A feature with no message at all is listed in `WITHOUT_STRINGS` of `lingui.config.ts`. Numbers, dates and durations go through `Intl` (`i18n.date`, `i18n.number`) with the active language.

## Rules

- `oxfmt.config.ts` keeps `packages/i18n/locales` out of `bun fmt`; the `.po` files are written by Lingui only, apart from a translation typed into `msgstr`.
- `lingui compile` is not run: the Vite plugin compiles each `.po` at build time, and the Bun preload does the same for tests. The room build has one chunk per language, `apps/room/src/catalogues/<language>.ts`, which takes every feature's file of it: a file per feature compressed badly on the way to the first seat. A new language adds its file there.
