---
paths:
  - "apps/room/**"
  - "apps/site/**"
  - "apps/arena/**"
  - "packages/table/**"
---

# Upstream first

basalt-ui and basalt-server are the owner's own, young packages and v9 is their first consumer built from nothing, so what this repo finds awkward flows back into them (the rules below hold for basalt-server in `apps/api` as for basalt-ui). basalt's own `basalt-*` rules, its lint presets and its design reviewer say how to build; this rule says what to do when basalt-ui is the problem.

## The rule

- **A gap or friction is filed upstream, never patched here.** A missing part, token or lint seam, a step of `init`, `sync` or `doctor` that failed, a default wrong for a Bun monorepo with several roots, a doc that sent you the wrong way: `factory signal file --from agent:free-planning-poker --repo basalt-ui --title … --text …` with a minimal reproduction from this repo (a lead's token cannot `factory issue new`; triage makes the Issue, and an existing one is matched and amended). `factory issue list --repo basalt-ui` shows what is filed. The managed block tells an agent to draft the issue for a person; here the lead files the signal.
- **Read what the package means to be before filing** (basalt-ui's `docs/ROADMAP.md` and `docs/DESIGN-CORE.md`, basalt-server's `README.md` and `AGENTS.md`), so the request fits its direction, and offer back what v9 built that another consumer would want. Small Issues, iterated.
- **Wait for it or build behind a named seam.** Defer the row until the release that carries the fix (`factory issue defer`), or build behind a seam with the Issue's number in a comment that a later row deletes. Never copy a basalt part into this repo to change it.
- **A waiver ends in `-- <why>`**, names the upstream Issue when basalt-ui is the reason, and shows in `.basalt/record.txt` (`basalt-ui lint --stats`, committed).
- **basalt's presets are used as shipped** for the interface roots (`apps/room`, and the roots a row declares in `.basalt/manifest.json`); `apps/api` and the packages stay on the `basalt-config` base.
- **Every interface row reports** what it filed upstream, in one line of its pull request, even "nothing", and runs the design reviewer before it asks for review.
- **The game surface is bespoke.** `packages/table` passes basalt's `primitive-bypass` lint through the seam the arena row establishes; its colours come from basalt tokens through the game tokens (felt, card face, card back, glow), never a literal.

## Why

`docs/v9/ENGINEERING.md`, Working with basalt-ui.

## The check

`basalt-ui lint` and `sync --check` in `make check-fast`, `doctor` in `make check`; the pull request template's line for upstream Issues.
