#!/bin/bash
# usage: measure.sh <tree>
#   <tree> is an exported commit with its dependencies:
#   out=$(mktemp -d) && git archive <commit> | tar -x -C "$out" && (cd "$out" && bun install --frozen-lockfile --ignore-scripts) && bash measure.sh "$out"
# Prints every tree number of the maturation cycle's baseline table (README.md). Live numbers (check-fast time,
# CI minutes, the factory's record) are separate commands in README.md, section Commands.
#
# File sets (named once here, used below):
#   SRC   *.ts *.tsx under apps packages scripts infra arena load e2e, minus TEST, minus generated
#         (routeTree.gen.ts, *.gen.ts, packages/i18n/src/locales/**, *.d.ts) and node_modules, dist, .astro.
#   TEST  test/ and tests/ folders, *.test.*, *.spec.*, *.e2e.*, e2e/, load/, packages/test-kit. fallow draws its own line
#         (its config: .fallowrc.jsonc, entry points listed there); its counts below are fallow's, not these sets.
#   SCOPE the cycle's areas: packages/room-core packages/room-client packages/telemetry apps/api apps/room.
set -u
cd "$1" || exit 1
T=$(mktemp -d)
rg --files -g '*.ts' -g '*.tsx' apps packages scripts infra arena load e2e \
  -g '!**/node_modules/**' -g '!**/dist/**' -g '!**/.astro/**' -g '!*.gen.ts' -g '!*.d.ts' -g '!packages/i18n/src/locales/**' \
  | sort > "$T/all"
istest='(/test/|/tests/|\.test\.|\.spec\.|\.e2e\.|^e2e/|^load/|^packages/test-kit/)'
grep -vE "$istest" "$T/all" > "$T/src"; grep -E "$istest" "$T/all" > "$T/test"
lines() { [ -s "$1" ] && tr '\n' '\0' < "$1" | xargs -0 cat | wc -l | tr -d ' ' || echo 0; }

echo "## TS lines: src, test (files)"; echo "src $(lines "$T/src") ($(wc -l < "$T/src" | tr -d ' ')) test $(lines "$T/test") ($(wc -l < "$T/test" | tr -d ' '))"
echo "## TS lines by area: src test"
for a in packages/room-core packages/room-client packages/telemetry packages/table packages/i18n packages/test-kit apps/api apps/room apps/site apps/arena arena scripts e2e load infra; do
  grep "^$a/" "$T/src" > "$T/a.src"; grep "^$a/" "$T/test" > "$T/a.test"
  printf "%s\t%s\t%s\n" "$a" "$(lines "$T/a.src")" "$(lines "$T/a.test")"
done
echo "## TS lines, the cycle's scope: src test"
grep -E '^(packages/(room-core|room-client|telemetry)|apps/(api|room))/' "$T/src" > "$T/s.src"
grep -E '^(packages/(room-core|room-client|telemetry)|apps/(api|room))/' "$T/test" > "$T/s.test"
echo "$(lines "$T/s.src") $(lines "$T/s.test")"
echo "## ten largest src files (lines)"; tr '\n' '\0' < "$T/src" | xargs -0 wc -l | grep -v ' total$' | sort -rn | head -10
echo "## ten largest test files (lines)"; tr '\n' '\0' < "$T/test" | xargs -0 wc -l | grep -v ' total$' | sort -rn | head -10

echo "## room-core: protocol commands and events (distinct quoted names 'poker.*' and kernel names in protocol/names.ts)"
rg -o "'[a-z]+(\.[a-z_]+)+'" packages/room-core/src/protocol/names.ts | sort -u | wc -l
echo "## ports: object types exported from */ports.ts, and their members (two-space-indented member lines; misses members written on one line)"
for f in $(rg --files -g 'ports.ts' apps packages -g '!**/node_modules/**'); do
  printf "%s\t%s types\t%s members\n" "$f" "$(rg -c '^export type \w+ = \{' "$f" || echo 0)" "$(rg -c '^  (readonly )?[a-zA-Z]+\??(<[^>]*>)?[:(]' "$f" || echo 0)"
done
echo "## Effect in apps/api/src, non-test: service classes (Context.Service|Context.Tag|Effect.Service), tagged errors, Layer.* calls, files importing effect"
printf "services %s errors %s layer-calls %s files %s\n" "$(rg -c 'extends (Context\.(Tag|Service)|Effect\.Service)' apps/api/src -g '!*.test.ts' | awk -F: '{s+=$2} END {print s+0}')" "$(rg -c 'extends Data\.TaggedError' apps/api/src -g '!*.test.ts' | awk -F: '{s+=$2} END {print s+0}')" "$(rg -o 'Layer\.[a-zA-Z]+\(' apps/api/src -g '!*.test.ts' | wc -l | tr -d ' ')" "$(rg -l "from 'effect" apps/api/src -g '!*.test.ts' | wc -l | tr -d ' ')"
echo "## HTTP routes in apps/api/src/http (Elysia .get/.post/.put/.patch/.delete calls, chained or inline; non-test)"
rg -o '(^\s*|Elysia\(\))\.(get|post|put|patch|delete)\(' apps/api/src/http -g '!*.test.ts' | wc -l | tr -d ' '
echo "## Postgres: tables (pgTable), migrations, migrations that drop"
printf "tables %s migrations %s dropping %s\n" "$(rg -c 'fpp\.table\(' apps/api/src/db/schema.ts)" "$(ls -d apps/api/drizzle/*/ 2>/dev/null | wc -l | tr -d ' ')" "$(rg -il 'drop (table|column)' apps/api/drizzle 2>/dev/null | wc -l | tr -d ' ')"
echo "## jobs: entries under apps/api/src/jobs"; ls apps/api/src/jobs | tr '\n' ' '; echo
echo "## env names FPP_* / VITE_* / PUBLIC_* in non-test code, config and deploy (distinct)"
rg -o --no-filename '\b(FPP|VITE|PUBLIC)_[A-Z0-9_]*[A-Z0-9]' apps/*/src apps/*/scripts packages/*/src scripts deploy Makefile .github infra project.yaml -g '!*.test.*' -g '!**/node_modules/**' 2>/dev/null | sort -u > "$T/env"; wc -l < "$T/env" | tr -d ' '
echo "## env names parsed by apps/*/src/env.ts (distinct)"
rg -o --no-filename '\b[A-Z][A-Z0-9]*_[A-Z0-9_]*[A-Z0-9]\b' apps/*/src/env.ts | sort -u | wc -l
echo "## import-v1 (cutover, still owed): lines in src and test"
rg --files apps/api -g '*import-v1*' -g '!**/node_modules/**' > "$T/imp"; rg --files apps/api/src/core/import-v1 apps/api/src/jobs/import-v1 apps/api/test 2>/dev/null | grep -i import >> "$T/imp"; sort -u "$T/imp" -o "$T/imp"; lines "$T/imp"

echo "## test files by tier: unit server site planted ui-case-files e2e-specs"
u=$(grep -E '\.test\.tsx?$' "$T/all" | grep -vE '\.(server|site|planted)\.test\.' | grep -v '^apps/arena/' | wc -l | tr -d ' ')
s=$(grep -cE '\.server\.test\.tsx?$' "$T/all"); si=$(grep -cE '\.site\.test\.tsx?$' "$T/all"); p=$(grep -cE '\.planted\.test\.tsx?$' "$T/all")
e=$(grep -cE '^e2e/.*\.(e2e|spec)\.tsx?$' "$T/all")
echo "unit $u server $s site $si planted $p e2e $e"
echo "## unit-time ceilings (EXEMPT entries in scripts/unit-times.ts)"; awk '/^export const EXEMPT/,/^}/' scripts/unit-times.ts | grep -c ": [0-9]"
echo "## check-fast steps (\$(call step,...) lines in the check-fast-steps recipe; factory-files runs after it)"
awk '/^check-fast-steps:/,/^$/' Makefile | grep -c 'call step,'
echo "## Makefile targets, Makefile lines"; grep -cE '^[a-z][a-z0-9-]*:' Makefile; wc -l < Makefile | tr -d ' '
echo "## scripts/ files and lines (non-test)"; grep '^scripts/' "$T/src" > "$T/sc"; echo "$(wc -l < "$T/sc" | tr -d ' ') $(lines "$T/sc")"

echo "## dependencies declared (dependencies + devDependencies) per package.json"
for p in package.json apps/*/package.json packages/*/package.json e2e/package.json load/package.json; do
  [ -f "$p" ] && printf "%s\t%s\n" "$p" "$(jq '((.dependencies // {}) + (.devDependencies // {})) | length' "$p")"
done

echo "## agent surface: bytes of AGENTS.md (root, all), .claude/rules (all, non-basalt), .claude/skills (all)"
printf "root %s all %s\n" "$(wc -c < AGENTS.md | tr -d ' ')" "$(rg --files -g 'AGENTS.md' -g '!**/node_modules/**' | tr '\n' '\0' | xargs -0 cat | wc -c | tr -d ' ')"
printf "rules %s non-basalt %s skills %s\n" "$(cat .claude/rules/*.md | wc -c | tr -d ' ')" "$(ls .claude/rules/*.md | grep -v '/basalt-' | tr '\n' '\0' | xargs -0 cat | wc -c | tr -d ' ')" "$(find .claude/skills -type f -name '*.md' -print0 | xargs -0 cat | wc -c | tr -d ' ')"
echo "## nested AGENTS.md in the cycle's scope (bytes)"
for f in $(rg --files -g 'AGENTS.md' packages/room-core packages/room-client packages/telemetry apps/api apps/room -g '!**/node_modules/**'); do printf "%s\t%s\n" "$f" "$(wc -c < "$f" | tr -d ' ')"; done

echo "## documents: md bytes under docs (all, minus docs/plan, docs/v9/evidence, docs/v9/research, docs/research, docs/archive)"
printf "all %s reading %s\n" "$(find docs -name '*.md' -type f -print0 | xargs -0 cat | wc -c | tr -d ' ')" "$(find docs -name '*.md' -type f -not -path 'docs/plan/*' -not -path 'docs/v9/evidence/*' -not -path 'docs/v9/research/*' -not -path 'docs/research/*' -not -path 'docs/archive/*' -print0 | xargs -0 cat | wc -c | tr -d ' ')"
echo "## ten largest md under docs (bytes)"; find docs -name '*.md' -type f -print0 | xargs -0 wc -c | grep -v ' total$' | sort -rn | head -10
echo "## plan rows v9: open done"; printf "%s %s\n" "$(ls docs/plan/v9/*.yaml | wc -l | tr -d ' ')" "$(ls docs/plan/v9/done/*.yaml | wc -l | tr -d ' ')"

echo "## fallow (version, config .fallowrc.jsonc at this commit)"; fallow --version | head -1
fallow dead-code --format json > "$T/dc.json" 2>/dev/null; rc=$?; [ $rc -gt 1 ] && echo "fallow dead-code exit $rc"
jq -c '{total: .total_issues, summary}' "$T/dc.json"
fallow dupes --format json > "$T/du.json" 2>/dev/null; rc=$?; [ $rc -gt 1 ] && echo "fallow dupes exit $rc"
jq -c .stats "$T/du.json"
echo "## fallow dupes, the cycle's scope (findings narrowed to each path; the corpus is the whole project)"
for a in packages/room-core packages/room-client packages/telemetry apps/api apps/room; do
  printf "%s\t%s\n" "$a" "$(fallow dupes --format json --no-fragments "$a" 2>/dev/null | jq -c '{groups: (.clone_groups | length), lines: ([.clone_groups[].instances[] | select(.file | startswith("'"$a"'")) | (.end_line - .start_line + 1)] | add // 0)}')"
done
fallow health --format json > "$T/he.json" 2>/dev/null; rc=$?; [ $rc -gt 1 ] && echo "fallow health exit $rc"
jq -c '{summary, health_score, vital_signs}' "$T/he.json"
K="$(printenv MEASURE_KEEP || echo "$T")"; mkdir -p "$K" && cp "$T"/*.json "$K/" 2>/dev/null
