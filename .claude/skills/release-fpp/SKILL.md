---
name: release-fpp
description: Cut a Free Planning Poker release with release.yml - dry run, the lead of a minor or major release, allow_major, and the checks after. Use when the user asks to release or publish a version.
---

# Release Free Planning Poker

`release.yml` is the way: it also publishes the release's image (`publish-image.yml`), which a local `bun run release` does not. release-it computes the version from the commits; the notes are the changie fragments already in `.changes/unreleased/`, written for users with each change, so nothing is summarised or edited afterwards. What a release is made of and what the run refuses: `docs/shipping.md`, section Releases. A major is the owner's call. `v1` is not released while frozen.

## Precondition

A real run needs the repository secret `RELEASE_TOKEN`, a token that may push to the protected `master` (`gh secret list` shows it). Without it the run fails in its first step; only the dry run works. Creating the token is the owner's.

## Steps

1. **Dry run:** `gh workflow run release.yml -f dry_run=true`, adding `-f allow_major=true` when a major is intended, then `gh run watch`. The step "Resolve and gate next version" names the version, the step "Release notes" prints the notes. The step "Run release-it" also previews a list of commit subjects: release-it's log, not the notes.
2. **Read the notes** as a user of the app would. A sentence that names a file or an Issue, or a change no user notices, is fixed in its fragment under `.changes/unreleased/`; within a kind, the change most users meet comes first (changie orders fragments by their `time`).
3. **Lead, for a minor or major** (a patch has none): write `.changes/unreleased/lead.md`, one to three sentences on what the release is about for its user, from the fragments and nothing else, without version numbers, thanks or "this release". Open it with `# <title>`, one short phrase, and that title names the release in the heading of `CHANGELOG.md`, on `/roadmap` and in the GitHub release name (`v<version> — <title>`); without that line the release stays bare. Prose paragraphs only after it. A major's lead is longer: what the version is and how to move to it. Run it through `/prose` where available.
4. **Merge** steps 2 and 3 through a pull request (`AGENTS.md`, section Deploy) with a `docs:` commit, then repeat the dry run on `master`. It must print what you expect.
5. **Release:** `gh workflow run release.yml` (with `-f allow_major=true` for a major), then `gh run watch`.
6. **Prove it:** `gh release view <version>` shows the notes; `.changes/<version>.md` is on `master` and `.changes/unreleased/` is empty; the job "publish image" is green; the "Deploy site" run of the release commit is green, which is what puts the release on `/roadmap`. Then set `coming` in `apps/site/src/data/next.ts` to the next version: `/roadmap` heads the pending lead with it.

## When it fails

- **"No bump-eligible commits":** only `chore`, `test`, `style` and `build` landed since the last tag. Nothing to release.
- **"Refusing a major bump":** find the breaking commit before passing `allow_major`.
- **"lead.md is pending":** the version resolved to a patch. A lead written for a minor or major means the expected commit is missing; else delete the lead.
- **"no fragment in .changes/unreleased":** nothing since the last release was written for users. The merges are deployed; there is no release to cut.
- **The tag `v1-freeze` is not a version:** `.release-it.json` `git.tagMatch` skips it. By hand: `git describe --tags --abbrev=0 --match '[0-9]*.[0-9]*.[0-9]*'`.
