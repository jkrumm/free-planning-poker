#!/usr/bin/env bash
# Test of scripts/check-fragment.sh: builds a throwaway repo per case and checks the gate's verdict.
set -uo pipefail

GATE="$(cd "$(dirname "$0")" && pwd)/check-fragment.sh"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
failures=0

new_repo() {
  rm -rf "$tmp/r" && mkdir "$tmp/r" && cd "$tmp/r" || exit 1
  git init -q -b master
  git config user.email test@example.com && git config user.name test
  mkdir -p apps/api/src apps/arena .changes/unreleased
  echo base > apps/api/src/a.ts && echo base > apps/arena/a.txt && touch .changes/unreleased/.gitkeep
  git add -A && git commit -qm 'chore: base'
  git checkout -q -b topic
}

commit() { # <message> <file>...
  local message="$1"; shift
  for f in "$@"; do mkdir -p "$(dirname "$f")"; echo "$RANDOM" >> "$f"; done
  git add -A && git commit -qm "$message"
}

expect() { # <name> <want: pass|fail> [message-fragment]
  local out rc=0
  out="$(bash "$GATE" master 2>&1)" || rc=$?
  local got=pass; [[ $rc -ne 0 ]] && got=fail
  if [[ "$got" != "$2" ]] || { [[ -n "${3:-}" ]] && ! grep -qF -- "$3" <<<"$out"; }; then
    echo "FAIL $1: want $2, got $got (rc=$rc)"; echo "$out" | sed 's/^/    /'; failures=$((failures + 1))
  else
    echo "ok   $1"
  fi
}

new_repo; expect 'empty range passes' pass
new_repo; commit 'fix: handle x' apps/api/src/a.ts
expect 'fix under a product path with no fragment fails and names changie' fail 'changie new --kind'
new_repo; commit 'fix: handle x' apps/api/src/a.ts; commit 'docs: note' .changes/unreleased/Fixed-1.yaml
expect 'a fragment passes' pass
new_repo; commit 'feat: new thing' apps/api/src/a.ts
expect 'feat with no fragment fails' fail
new_repo; commit 'fix: handle x' apps/api/src/a.ts; commit 'docs: lead' .changes/unreleased/lead.md
expect 'a lead alone is no fragment' fail
new_repo; commit 'chore: tidy' apps/api/src/a.ts
expect 'chore passes without a fragment' pass
new_repo; commit 'fix: arena typo' apps/arena/a.txt
expect 'fix outside the product paths passes' pass
new_repo; commit 'fix: test only' apps/api/src/a.test.ts packages/room-core/test/b.ts apps/site/scripts/c.ts apps/api/AGENTS.md
expect 'fix touching only tests, build scripts and agent files passes' pass
new_repo; commit 'fix(JK-1): handle x' apps/site/src/content/a.md
expect 'a scoped fix of site content with no fragment fails' fail
new_repo; commit $'fix: never shipped\n\nChangelog: none' apps/api/src/a.ts
expect 'the Changelog: none trailer passes' pass
new_repo; commit 'fix!: break x' apps/api/src/a.ts
expect 'a breaking fix with no fragment fails' fail
new_repo; git checkout -q master && printf 'kind: Fixed\nbody: the proxy timeout\n' > .changes/unreleased/Fixed-old.yaml && git add -A && git commit -qm 'docs: old note' && git checkout -q -B topic
commit 'fix: handle x' apps/api/src/a.ts; git rm -q .changes/unreleased/Fixed-old.yaml && printf 'kind: Fixed\nbody: the proxy timeout\n' > .changes/unreleased/Fixed-new.yaml && git add -A && git commit -qm 'docs: prune and re-add'
expect 'a fragment pruned and re-added as a rename still counts as added' pass

exit $((failures > 0))
