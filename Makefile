.DEFAULT_GOAL := help
.PHONY: help load check-fast check-fast-static check-fast-steps check fmt fmt-check lint types boundaries test test-server spec build site site-run site-beta site-browser size-room size-site budget-browser lab-site lab-room budgets budgets-run arena arena-score arena-score-run e2e e2e-polish e2e-beta parity umami-visits umami-reports beta-refresh v1-addresses site-deploy site-destroy indexnow site-bot-probe factory-files bun-version lanes deploy verify verify-production verify-next verify-v9 logs import-v1 data-figures v1-mariadb v9-image v9-image-perms v9-up v9-down v9-sweep v9-logs v9-replace-api v9-smoke v9-size ui-test ui-shots ui-shots-update ui-image ui-run

# Public production hostnames of v1, which runs from the branch v1 until the
# cutover, and the beta host, where a push that changes what the image holds rolls out (deploy-next.yml).
# Overridable so `verify` can be pointed at another host.
WEB_URL ?= https://free-planning-poker.com/
SERVER_URL ?= https://server.free-planning-poker.com/health
ANALYTICS_URL ?= https://analytics.free-planning-poker.com/health
NEXT_ORIGIN ?= https://next.free-planning-poker.com
# The site's pages verify-v9 probes on any origin: each answers 200 from the Worker; noindex only on the beta host.
NEXT_SITE_PATHS ?= / /guide
# The arena gallery is copied into the beta build only (the production build has no /arena/), so only the beta host probes it.
BETA_ONLY_SITE_PATHS ?= /arena/

# Compose service whose logs `make logs` tails. v1's server by default; override for
# another container, e.g. `make logs SERVICE=fpp-analytics`, or the beta host's: `make logs SERVICE=fpp-api`.
SERVICE ?= fpp-server

# A step prints its name and its seconds when it ends; on failure it prints FAILED and stops the target. Seconds come from
# Perl's Time::HiRes: macOS's date has no sub-second field.
clock = perl -MTime::HiRes=time -e 'print time'
took = perl -MTime::HiRes=time -e 'printf "%.1f", time - shift' "$$t0"
step = t0=$$($(clock)); if $(2); then echo "==> $(1) ($$($(took)) s)"; else echo "==> FAILED: $(1) ($$($(took)) s)"; exit 1; fi

# JUnit for one test step, only when the factory asks for it (factory slot run sets FACTORY_JUNIT_DIR).
JUNIT = $(if $(FACTORY_JUNIT_DIR),--reporter=junit --reporter-outfile=$(FACTORY_JUNIT_DIR)/$(1).xml)

# The server tier runs in a factory test slot when the factory is on this host (project.yaml steps.test-server); in CI directly.
slot = $(if $(shell command -v factory 2>/dev/null),factory slot run --name "free-planning-poker $(1)" --,)

# Off CI, a step of a lane (app, ui) that the branch does not touch passes with one line, as CI skips its job: lanes.sh in local
# mode (`make lanes`) against origin/master, and no untracked file under the lane's or every line's paths (lanes.sh diffs
# tracked paths only). CI sets CI=true and runs every step. A run that names its states, sweep or tests (the argument)
# runs too. lanes.sh that cannot tell prints true, so the step runs.
# $(1) is the lane, $(2) the arguments that name what to run.
lane-untouched = [ -z "$(CI)$(2)" ] && env -u GITHUB_OUTPUT EVENT=local .github/lanes.sh 2>/dev/null | grep -qx '$(1)=false' && [ -z "$$(git ls-files --others --exclude-standard -- $$(sed -En 's/^($(1)|every):[[:space:]]*//p' .github/lanes))" ]

# The unit tier's files run in 2 worker processes, each file in a fresh global (docs/development.md, Check tiers): one
# process after another took the whole budget of check-fast. Not more, because the tier is check-fast's memory peak and
# several leads share the mini (budget 2048 MiB).
UNIT_WORKERS = 2
# JavaScriptCore sizes its heap from the host's RAM. Told it has 1 GiB a worker collects sooner; this is no hard limit,
# and the workers inherit it from the environment. A smaller figure costs more time than it saves memory.
UNIT_HEAP = BUN_JSC_forceRAMSize=1073741824
# A step host runs a lead's own check-fast in a container that sets CI=true, which there would add every
# render test to it, on a host 4 to 9 times slower than the mini. The factory sets FACTORY_STEP_CORES there and GitHub does not.
CI_RUN = $(if $(FACTORY_STEP_CORES),,$(CI))
# CI's check job names the lanes a pull request left untouched (.github/lanes.sh, .github/workflows/ci.yml): LANE_APP=false
# leaves out the server tier and the render tests, LANE_I18N=false the planted message tests. Unset or true runs them, so
# nightly.yml and a local run do.
SKIP_APP = $(filter false,$(LANE_APP))
SKIP_I18N = $(filter false,$(LANE_I18N))
# Many unit tests spawn a CLI (lingui, drizzle-kit, changie, the linter): bun's 5 s default fails them on a loaded host.
UNIT_TIMEOUT_MS = 30000
# Outside CI a red unit run stops after 3 failures per worker process, a red site run after 3 in all: a broken mount or a loaded host fails each test after
# its 30 s timeout, and the whole tier ran to the end (11.4 min of one slot on 2026-12-21, against 25 s green). A green run is the
# same run. CI keeps the whole list of failures, and a step host (FACTORY_STEP_CORES) is outside CI.
TEST_BAIL = $(if $(CI_RUN),,--bail=3)

# The unit tier always writes JUnit: scripts/unit-times.ts reads each file's time from it. The factory's directory where it
# asks for the file, else coverage/ (git-ignored).
UNIT_JUNIT = $(if $(FACTORY_JUNIT_DIR),$(FACTORY_JUNIT_DIR)/unit.xml,coverage/unit-junit.xml)
# Outside CI, and in CI without lane app, the render tests run only where a change can reach them (scripts/render-tests.ts).
RENDER_SKIP = $(if $(if $(CI_RUN),$(SKIP_APP),local),$(shell bun scripts/render-tests.ts))
# Not in the unit tier: the arena's entries run in `make arena` (no CI job: the arena closed), the planted-fault tests, each of which
# spawns lingui, in `make check`.
ARENA_TESTS = apps/arena/**
PLANTED_TESTS = **/*.planted.test.ts

# Server-tier tests start Postgres and run in `make check` only.
SERVER_TESTS = **/*.server.test.ts
# Their files run in 4 worker processes too, which share one test cluster and take a database each: one after another the
# tier missed its 20 s budget on a loaded host. A test then competes for the CPU, so bun's 5 s default is too short.
SERVER_WORKERS = 4
SERVER_TIMEOUT_MS = 30000

# Effect's type-aware lint rules (effecttsgo/*) run only through effect-tsgo's patched linter, from apps/api (the Effect tool set its package.json pins), over the services folders and the plain core.
EFFECT_DIRS = src/app src/db src/jobs src/core

# The v9 stack (deploy/compose.yml, the file users self-host with, and deploy/compose.build.yml, which builds the image from
# this checkout): the API image with the room app, and PostgreSQL 18. Docker is driven from these targets only. A lead starts
# the stack inside a slot (`factory slot run -- make v9-up`), never from a bare shell.
V9_PROJECT ?= fpp-v9
V9_COMPOSE = docker compose -p $(V9_PROJECT) -f deploy/compose.yml -f deploy/compose.build.yml
# The self-hosting file has no default for its two secrets; a local stack gets these values (never a deployment's), unless
# deploy/.env exists: Compose ranks the environment above that file, so exporting them would override a real `.env`. The suite
# (e2e/suite/run.ts) and a caller's environment override them.
ifeq ($(wildcard deploy/.env),)
export POSTGRES_PASSWORD ?= fpp-local
export VISITOR_KEY ?= local.dev.only.visitor.key.placeholder.x
endif
export FPP_IMAGE ?= fpp-api:local
# CI loads the built image and starts it with V9_UP_FLAGS=--no-build; locally the stack builds its own.
V9_UP_FLAGS ?= --build
export FPP_PORT ?= 7740
export OTEL_SERVICE_VERSION ?= $(shell git rev-parse --short=7 HEAD 2>/dev/null || echo local)

# The load test (docs/v9/evidence/load.md, load/AGENTS.md): k6 in a container against the v9 stack, in a Compose project of its
# own that load/run.ts starts and removes. Always in a slot, which is where a lead's containers belong. LOAD_SCALE=full is
# the claim (500 rooms, about 3.5 minutes), which the nightly workflow runs; nightly is a tenth of it (50 rooms), for a quick
# local run. HANDOFF=1 replaces the API container halfway.
LOAD_SCALE ?= full

# The interface harness (apps/room/test/ui, docs/development.md "Interface tests"): component tests with axe, the overflow
# check and screenshots, in Chromium inside Playwright's image pinned by version and digest, the same one on the mini and in
# CI (both arm64). The page is built here; test/ui/run.ts copies what the tests need into a container with no network and
# copies back what they wrote. STATES=<pattern> limits a run to the cases whose name holds it (or matches it, with *).
# The image's name lives under apps/room, so that a change to it runs CI's job ui (lane ui).
export UI_IMAGE = $(shell cat apps/room/test/ui/image)
UI_MODE ?= test

# Site tests read the built output, so they run in `make site` only.
SITE_TESTS = **/*.site.test.ts

help: ## List available targets
	@grep -hE '^[a-zA-Z0-9_-]+:.*## .*$$' $(MAKEFILE_LIST) \
		| awk 'BEGIN {FS = ":.*## "}; {printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}'

check-fast: ## Once before the first review and once on the landed head: format, lint (and basalt-server's preset over apps/api), basalt-ui, basalt-server doctor, messages, Effect lint, types, boundaries, public scan, release notes, unit tests, factory files (budget: docs/development.md, Budgets)
	@t0=$$($(clock)); $(MAKE) --no-print-directory check-fast-static && $(call slot,check-fast) $(MAKE) --no-print-directory check-fast-steps && $(MAKE) --no-print-directory factory-files && echo "==> check-fast passed ($$($(took)) s)"

# The Effect lint runs on 2 threads: it takes every core of the host otherwise, and a lint with a JS plugin then fails to
# spawn its type checker with "Cannot allocate memory" in the factory's amd64 step container on the MacBook, with no memory
# limit reached.
LINT_THREADS = --threads 2

# One `bun check` per project (--no-script: the root manifest has a check script of its own). Nothing is cached: a full run
# takes seconds.
TSC_PROJECTS = tsconfig.json tsconfig.dom.json apps/api/tsconfig.json e2e/tsconfig.json load/k6/tsconfig.json infra/tsconfig.json
TYPE_CHECK = $(foreach p,$(TSC_PROJECTS),bun check --no-script -p $(p) &&) true

# The static half of check-fast. It runs first and outside the test slot, which holds the tests and the doctor.
check-fast-static:
	@$(MAKE) --no-print-directory bun-version
	@$(call step,tool pins (basalt-config),bun node_modules/basalt-config/src/pins.ts)
	@$(call step,format (bun fmt --check),bun fmt --no-script --check)
	@$(call step,lint (bun lint, basalt-config base),bun lint --no-script --type-aware --deny-warnings -c .oxlintrc.base.json)
	@$(call step,lint (bun lint, basalt-server preset over apps/api),bun lint --no-script --type-aware --deny-warnings -c apps/api/.oxlintrc.json apps/api)
	@$(call step,effect lint (effect-tsgo oxlint),cd apps/api && node_modules/.bin/effect-tsgo oxlint --type-aware $(LINT_THREADS) -c oxlint.effect.json --deny-warnings $(EFFECT_DIRS))
	@$(call step,messages (packages/i18n/scripts/messages.ts),bun packages/i18n/scripts/messages.ts)
	@$(call step,basalt-ui (lint, sync --check),bunx --no-install basalt-ui lint && bunx --no-install basalt-ui sync --check >/dev/null)
	@$(call step,types (bun check),$(TYPE_CHECK))

# The rest of check-fast, run inside one slot named `free-planning-poker check-fast`: the throughput record measures the budget on that name.
check-fast-steps:
	@$(call step,boundaries (scripts/boundaries.ts),bun scripts/boundaries.ts)
	@$(call step,public scan (scripts/public-scan.ts),bun scripts/public-scan.ts)
	@$(call step,basalt-server doctor (apps/api),apps/api/node_modules/.bin/basalt-server doctor apps/api --entry src/main.ts)
	@$(call step,release notes (scripts/check-fragment.sh),bash scripts/check-fragment.sh)
	@$(call step,unit tests (bun test),$(UNIT_HEAP) bun test --parallel=$(UNIT_WORKERS) $(TEST_BAIL) --timeout=$(UNIT_TIMEOUT_MS) --reporter=junit --reporter-outfile=$(UNIT_JUNIT) --path-ignore-patterns='$(SERVER_TESTS)' --path-ignore-patterns='$(SITE_TESTS)' --path-ignore-patterns='$(ARENA_TESTS)' --path-ignore-patterns='$(PLANTED_TESTS)' $(RENDER_SKIP))
	@$(call step,unit test times (scripts/unit-times.ts),bun scripts/unit-times.ts $(UNIT_JUNIT))

# CI runs the interface harness in its own job (ui, on arm64), so its check job sets SKIP_UI=1.
check: check-fast ## The full gate: check-fast, the server tests against Postgres, the build, the interface harness (Docker)
	@$(call step,release-notes gate test,bash scripts/check-fragment.test.sh)
	$(if $(SKIP_I18N),@echo "==> i18n planted tests skipped: no change to packages/i18n or apps/room/src",@$(call step,i18n planted tests,bun test packages/i18n/scripts/messages.planted.test.ts --timeout=$(UNIT_TIMEOUT_MS) $(call JUNIT,i18n-planted)))
	@$(call step,basalt-ui doctor,bunx --no-install basalt-ui doctor >/dev/null)
	$(if $(SKIP_APP),@echo "==> server tests skipped: no change to lane app",@$(call step,server tests,$(call slot,test-server) $(MAKE) --no-print-directory test-server))
	@$(call step,build,$(MAKE) --no-print-directory build)
	$(if $(SKIP_UI),@echo "==> interface harness skipped (SKIP_UI)",@$(MAKE) --no-print-directory ui-test)
	@echo "==> check passed"

fmt: ## Format every file in place
	@bun fmt --no-script

test-server: ## Server-tier tests: one Postgres cluster per run from PG_BIN_DIR, a database per test
	@bun test --parallel=$(SERVER_WORKERS) --timeout=$(SERVER_TIMEOUT_MS) $(call JUNIT,server) server.test

spec: ## Rewrite apps/api/openapi.json from the API's routes; `make check-fast` fails while it differs
	@bun apps/api/scripts/spec.ts

build: ## Build the room app (apps/room/dist) with its entry-size budget, and the API bundle
	@bun run --filter '@fpp/room' build
	@$(MAKE) --no-print-directory size-room
	@bun run --filter '@fpp/api' build

# The budgets (docs/v9/evidence/budgets.md). The two size gates run inside `build` (CI's job check) and `site-run` (job
# site); the two lab gates are CI steps of their own. `budgets` runs all four here, in one slot.
size-room: ## The room's static entry (180 kB gzip) and what loads before the name field (200 kB) and the first seat (305 kB), after its build (size-limit)
	@$(call step,room JavaScript sizes (size-limit),bun scripts/budgets/size.ts apps/room)

size-site: ## Every site page's JavaScript outside islands against 12 kB gzip, after the site's build (size-limit)
	@$(call step,site page JavaScript (size-limit),bun scripts/budgets/size.ts apps/site)

# A lab gate takes a slot of its own, unless `budgets` already holds one for the whole run (SLOTTED).
lab-slot = $(if $(SLOTTED),,$(call slot,$(1)))

budget-browser:
	@$(call step,budget browser (headless shell),e2e/node_modules/.bin/playwright install --only-shell chromium >/dev/null)

lab-site: budget-browser ## Lighthouse CI over the built site (LCP, CLS, TBT), after make site
	@$(call step,site lab budgets (Lighthouse CI),$(call lab-slot,lab-site) bun scripts/budgets/lighthouse.ts site)

lab-room: budget-browser ## Lighthouse CI over the room shell of the API image (Docker; NO_BUILD=1 takes FPP_IMAGE)
	@$(call step,room lab budgets (Lighthouse CI),$(call lab-slot,lab-room) bun scripts/budgets/lighthouse.ts room)

budgets: ## Every budget with its number and its limit: builds, size-limit, Lighthouse CI (Docker), in a slot
	@$(call slot,budgets) $(MAKE) --no-print-directory budgets-run

budgets-run:
	@$(call step,room build,bun run --filter '@fpp/room' build)
	@$(MAKE) --no-print-directory size-room
	@$(call step,site build,ASTRO_TELEMETRY_DISABLED=1 bun run --filter '@fpp/site' build)
	@$(MAKE) --no-print-directory size-site
	@$(MAKE) --no-print-directory lab-site SLOTTED=1
	@$(MAKE) --no-print-directory lab-room SLOTTED=1
	@echo "==> budgets passed"

# Each of these is a step of project.yaml that may run on a step host, inside the image of apps/room/test/ui/step.Dockerfile
# (UI_IN_IMAGE, no Docker). A comparison of some states, or of the full sweep (UI_SWEEP=full), has a slot name of its own,
# `ui-states`: that step names the variables a host is handed and the pictures it returns, `ui-test` returns nothing.
ui-test: ## Component tests of the room in the pinned container: axe, overflow, screenshots against the baselines (STATES=<pattern> as below; UI_SWEEP=full: every language sweep)
	@if $(call lane-untouched,ui,$(STATES)$(UI_SWEEP)); then echo "==> interface tests skipped: no change to lane ui (CI skips them too)"; else $(call step,interface tests,$(call slot,$(if $(STATES)$(UI_SWEEP),ui-states,ui-test)) $(MAKE) --no-print-directory ui-run UI_MODE=test); fi

ui-shots: ## Write the room's screenshots to apps/room/ui-shots (STATES=<pattern> for the states you touched)
	@$(call step,screenshots,$(call slot,ui-shots) $(MAKE) --no-print-directory ui-run UI_MODE=shots)

ui-shots-update: ## Rewrite the screenshot baselines, in the container only (STATES=<pattern> as above)
	@$(call step,baselines,$(call slot,ui-shots-update) $(MAKE) --no-print-directory ui-run UI_MODE=update)

ui-image: ## Pull the pinned Playwright image the interface harness runs in
	@docker image inspect $(UI_IMAGE) >/dev/null 2>&1 || docker pull $(UI_IMAGE)

ui-run: $(if $(UI_IN_IMAGE),,ui-image)
	@cd apps/room && bun run vite build -c test/ui/vite.config.ts --logLevel warn
	@bun apps/room/test/ui/run.ts $(UI_MODE)

# The marketing site (lane site): both targets and the fixture content, then the tests over the built output.
site: ## Build apps/site for production and beta, then test the output (lane site)
	@$(call step,site,$(call slot,site) $(MAKE) --no-print-directory site-run)
	@echo "==> site passed"

site-run:
	@$(call step,site types (astro check),cd apps/site && ASTRO_TELEMETRY_DISABLED=1 bunx --bun astro check --tsconfig tsconfig.check.json)
	@$(call step,site build (production, beta, fixtures),ASTRO_TELEMETRY_DISABLED=1 bun run --filter '@fpp/site' build)
	@$(MAKE) --no-print-directory size-site
	@$(call step,site tests,bun test apps/site e2e/parity/probe.site.test.ts $(TEST_BAIL) --timeout=$(UNIT_TIMEOUT_MS) $(call JUNIT,site))

site-beta: ## Build apps/site's beta target only, what lab-site measures (nightly.yml's job lab-site)
	@$(call step,site build (beta),$(call slot,site) env ASTRO_TELEMETRY_DISABLED=1 bun run --filter '@fpp/site' build:beta)

# The statistics page and the landing page in a browser (e2e/site), over make site's fixture-production build: which
# scripts load when, what the islands show, the landing page's ways in. Apart from `site` because the deploy needs no browser.
site-browser: ## The statistics and landing pages, and the way into the room, in the headless shell, after make site (lane site; CI's site job)
	@test -f apps/site/dist/fixture-production/analytics.html || { echo "==> no fixture build: run make site first"; exit 2; }
	@$(call step,site browser (headless shell),e2e/node_modules/.bin/playwright install --only-shell chromium >/dev/null)
	@$(call step,site browser (room build),bun run --filter '@fpp/room' build)
	@$(call step,site browser tests (playwright),$(call slot,site-browser) e2e/node_modules/.bin/playwright test -c e2e/site/playwright.config.ts)

load: ## Load test with k6: make load [LOAD_SCALE=full|nightly] [LOAD_ROOMS=n] [LOAD_SEATS=n] [HANDOFF=1] [NO_BUILD=1]; exits non-zero when a threshold fails
	@$(call step,load (k6, $(LOAD_SCALE)$(if $(HANDOFF), + handoff)),$(call slot,load) bun load/run.ts --scale $(LOAD_SCALE) $(if $(HANDOFF),--handoff) $(if $(NO_BUILD),--no-build) $(if $(LOAD_ROOMS),--rooms $(LOAD_ROOMS)) $(if $(LOAD_SEATS),--seats $(LOAD_SEATS)))

v9-image: ## Build the API image (apps/api/Dockerfile) as fpp-api:local
	@$(V9_COMPOSE) build api

v9-up: ## Start the v9 stack (API with the room app, PostgreSQL 18) and wait until it is healthy
	@$(V9_COMPOSE) up -d --wait $(V9_UP_FLAGS)
	@echo "==> v9 stack up on http://127.0.0.1:$(FPP_PORT)"

# The runtime user (bun, uid 1000) is neither owner nor group of /app: it needs read on every file and search on every directory.
# A symbolic COPY --chmod once left nested directories without the execute bit under the daemon's own BuildKit, which CI's buildx did not show.
v9-image-perms: ## Fail when a directory of the image fpp-api:local is not searchable, or a file not readable, by every user
	@bad=$$(docker run --rm --entrypoint sh fpp-api:local -c 'find /app \( -type d ! -perm -005 \) -o \( -type f ! -perm -004 \)'); \
	if [ -n "$$bad" ]; then echo "==> not accessible to the runtime user:"; echo "$$bad"; exit 1; fi; \
	echo "==> image modes ok"

v9-size: ## Print the image's size, uncompressed and as a gzipped `docker save` (what a registry would hold, near enough)
	@docker image inspect fpp-api:local --format 'uncompressed: {{.Size}} bytes'
	@echo "compressed: $$(docker save fpp-api:local | gzip -c | wc -c | tr -d ' ') bytes"

v9-down: ## Remove the v9 stack with its database volume
	@$(V9_COMPOSE) down --volumes --remove-orphans

# A run that was killed never reached its cleanup. A stack older than two hours (a run takes minutes) is removed; never fatal.
v9-sweep: ## Remove fpp-e2e-* and fpp-budgets-* stacks older than two hours, left by a killed run
	@bun e2e/suite/sweep.ts

v9-logs: ## The last 200 lines of every container of the v9 stack
	@$(V9_COMPOSE) logs --no-color --tail=200

# What a deploy does to the API (docs/v9/ARCHITECTURE.md, Server): SIGTERM and the drain, then a new container on the same database.
v9-replace-api: ## Stop the API container, remove it and start a new one against the same database
	@$(V9_COMPOSE) stop api
	@$(V9_COMPOSE) logs --no-color --tail=200 api || echo "==> the drained API's log could not be read"
	@$(V9_COMPOSE) rm --force api
	@$(V9_COMPOSE) up -d --no-deps --no-build --wait api

v9-smoke: ## Probe the running stack: /api/health answers 200, /room/x returns the shell, the two icons are images
	@curl -fsS http://127.0.0.1:$(FPP_PORT)/api/health
	@echo
	@curl -fsS http://127.0.0.1:$(FPP_PORT)/room/x | grep -q '/_room/' || { echo "==> /room/x is not the room app's shell"; exit 1; }
	@for icon in favicon.svg favicon.ico; do \
		curl -fsS -o /dev/null -w '%{content_type}' http://127.0.0.1:$(FPP_PORT)/$$icon | grep -q '^image/' || { echo "==> /$$icon is not an image"; exit 1; }; \
	done
	@echo "==> v9 smoke passed"

# The table arena (docs/v9/ARENA.md): the gallery with every entry under arena/entries, and one entry's scorecard.
arena: ## Build the table arena's gallery (apps/arena/dist) and render every entry through every scenario
	@$(call step,arena build (vite),bun run --filter '@fpp/arena' build)
	@$(call step,arena entries render every scenario,bun test apps/arena --timeout=$(UNIT_TIMEOUT_MS) $(call JUNIT,arena))

# The scorecard: static checks, then Playwright in the bundled headless shell, in a factory slot where there is one.
# Writes arena/scores/$(ENTRY)/index.html and score.json; exits non-zero when a rule of the floor fails. About 3 min.
arena-score: ## Score one table entry: make arena-score ENTRY=<name> (writes arena/scores/<name>/)
	@test -n "$(ENTRY)" || { echo "usage: make arena-score ENTRY=<name>"; exit 2; }
	@test -f "arena/entries/$(ENTRY)/index.tsx" || { echo "no entry at arena/entries/$(ENTRY)/index.tsx"; exit 2; }
	@$(call slot,arena-score) $(MAKE) --no-print-directory arena-score-run

# The whole scoring in one slot, so that a step host builds the gallery it measures.
arena-score-run:
	@test -n "$(ENTRY)" || { echo "usage: make arena-score ENTRY=<name>"; exit 2; }
	@$(MAKE) --no-print-directory arena
	@rm -rf "arena/scores/$(ENTRY)"
	@$(call step,arena static checks,bun apps/arena/scripts/static-score.ts $(ENTRY))
	@$(call step,arena browser (headless shell),e2e/node_modules/.bin/playwright install --only-shell chromium ffmpeg >/dev/null)
	@$(call step,arena scorecard (playwright),env ARENA_ENTRY=$(ENTRY) e2e/node_modules/.bin/playwright test -c e2e/arena/playwright.config.ts)

# The end-to-end suite (e2e/suite, lane app): one browser context per seat against a stack of its own on a port the system picks. e2e/suite/run.ts
# builds the room app and the API and runs them as plain processes on a private PostgreSQL (E2E_MODE=native, the default: no Docker
# engine). E2E_MODE=image builds and starts the image users self-host (deploy/compose.yml), as CI does with E2E_NO_BUILD and the
# loaded image. Arguments go to Playwright: make e2e E2E_ARGS='--grep "reload"'.
E2E_ARGS ?=
e2e: ## End-to-end suite against a stack of its own, in a slot (native, no Docker; E2E_MODE=image for the image; E2E_ARGS to Playwright)
	@$(call step,e2e browser (headless shell),e2e/node_modules/.bin/playwright install --only-shell chromium >/dev/null)
	@$(call step,e2e suite (stack + playwright),$(call slot,e2e) bun e2e/suite/run.ts $(E2E_ARGS))

# The polish suite (e2e/polish, docs/v9/evidence/room-polish.md): the arena's scenarios in the real room over the same
# kind of stack. POLISH=full is the whole matrix the nightly runs; without it, the pull request's subset.
POLISH ?=
e2e-polish: ## The polish suite against a stack of its own, in a slot (POLISH=full for the nightly matrix; E2E_ARGS to Playwright)
	@if $(call lane-untouched,app,$(E2E_ARGS)$(POLISH)); then echo "==> polish suite skipped: no change to lane app (CI skips it too)"; else \
		$(call step,e2e browser (headless shell),e2e/node_modules/.bin/playwright install --only-shell chromium >/dev/null); \
		$(call step,polish suite (stack + playwright),$(call slot,e2e-polish) env E2E_CONFIG=e2e/polish/playwright.config.ts POLISH=$(POLISH) bun e2e/suite/run.ts $(E2E_ARGS)); fi

# The tests tagged @smoke against a running host (the beta host), never production: they need no Docker.
e2e-beta: ## Smoke tests against a running host: make e2e-beta E2E_BASE_URL=<origin of the beta host>
	@test -n "$(E2E_BASE_URL)" || { echo "usage: make e2e-beta E2E_BASE_URL=<origin of the beta host>"; exit 2; }
	@$(call step,e2e browser (headless shell),e2e/node_modules/.bin/playwright install --only-shell chromium >/dev/null)
	@$(call step,e2e smoke (playwright),E2E_BASE_URL=$(E2E_BASE_URL) e2e/node_modules/.bin/playwright test -c e2e/suite/playwright.config.ts --grep @smoke $(E2E_ARGS))

# Stage 3's exit and the cutover's check (e2e/parity, docs/v9/evidence/site-parity.md): the v1 paths, the room paths and
# the crawl files over HTTP, then one scripted funnel session read back from Umami (FUNNEL=0 leaves it out). Umami's address
# and read key come from the environment, else from 1Password through secrets-run with a template of the
# owner's private dotfiles, because this repository is public: agents run these targets themselves (the owner, 2026-12-22).
UMAMI_ENV_TPL ?= $(HOME)/SourceRoot/dotfiles-private/templates/umami.env.tpl
UMAMI_ENV = $(if $(UMAMI_API_KEY),,secrets-run run --env-file=$(UMAMI_ENV_TPL) --)
UMAMI_WEBSITE_ID ?= $(shell sed -n 's/.*FPP_UMAMI_WEBSITE_ID: *//p' .github/workflows/deploy-site.yml | head -n 1)
MINUTES ?= 30
PARITY_BASE ?= $(NEXT_ORIGIN)
FUNNEL ?= 1
parity: ## v1 URLs, room paths, noindex, crawl files, on production the whole sitemap, and the funnel on PARITY_BASE (default the beta host; FUNNEL=0)
	@$(call step,e2e browser (headless shell),e2e/node_modules/.bin/playwright install --only-shell chromium >/dev/null)
	@$(call step,parity (probe + funnel),PARITY_BASE=$(PARITY_BASE) PARITY_FUNNEL=$(FUNNEL) $(call slot,parity) $(if $(filter 0,$(FUNNEL)),,$(UMAMI_ENV)) bun e2e/parity/run.ts)

umami-visits: ## What Umami stored of the beta host's visits in the last MINUTES (30): page views, events and the kept query
	@UMAMI_WEBSITE_ID=$(UMAMI_WEBSITE_ID) UMAMI_HOST=$(patsubst https://%,%,$(NEXT_ORIGIN)) MINUTES=$(MINUTES) $(UMAMI_ENV) bun e2e/parity/visits.ts

# Umami keeps them per website and v1 and v9 share the id, so one run serves both hosts.
umami-reports: ## Create or update Umami's funnels, goals and board by name (scripts/umami-reports.ts); without a key, list them
	@UMAMI_WEBSITE_ID=$(UMAMI_WEBSITE_ID) $(if $(wildcard $(UMAMI_ENV_TPL)),$(UMAMI_ENV)) bun scripts/umami-reports.ts

# Replaces the beta's data by a fresh import of v1: the vps repo's target, on its host. Never production's data once
# FPP_BETA is gone: the importer refuses.
beta-refresh: ## Replace the beta host's data by a fresh import of v1 (vps repo, make fpp-beta-refresh)
	@ssh vps 'cd ~/vps && make fpp-beta-refresh ENV=prod'

# The cutover's proof that old room links keep working (docs/v9/CUTOVER.md); names stay on the VPS, counts are printed.
v1-addresses: ## Ask ORIGIN for every room address in v1's MariaDB, on the VPS through Traefik (scripts/v1-addresses.sh)
	@ORIGIN=$(ORIGIN) ./scripts/v1-addresses.sh

# The plan and the project file must parse; skipped where the factory CLI is not installed (CI).
factory-files:
	@if command -v factory >/dev/null; then \
		$(call step,factory files (plan + project),factory plan check >/dev/null && factory project check); \
	else echo "factory files: skipped, no factory CLI on this host"; fi

# package.json's packageManager pins Bun for CI and the factory's step image; a different local Bun is a warning.
bun-version:
	@want=$$(sed -n 's/.*"packageManager": "bun@\([^"]*\)".*/\1/p' package.json); have=$$(bun --version); \
	[ "$$want" = "$$have" ] || echo "warning: bun $$have runs here, package.json pins $$want"

lanes: ## Which CI lanes this branch touches against origin/master (.github/lanes)
	@EVENT=local .github/lanes.sh

# The one-time import of v1 (apps/api/src/jobs/import-v1, docs/v9/evidence/import-rehearsal.md): reads a mariadb-dump
# file, plain or gzip, and writes into the Postgres of DATABASE_URL with VISITOR_KEY, both from the environment. A dry run
# unless APPLY=1; ALLOW_OTHER_ORIGINS=1 imports into a database that holds v9 rooms; REPLACE=1 empties the schema's data in the
# transaction that imports (the beta host only: refused without FPP_BETA=1 in the environment).
REPORT ?= import-v1-report.json
import-v1: ## Import a v1 dump: make import-v1 DUMP=<file.sql[.gz]> [APPLY=1] [REPLACE=1] [REPORT=<file>] (DATABASE_URL, VISITOR_KEY)
	@test -n "$(DUMP)" || { echo "usage: make import-v1 DUMP=<file.sql[.gz]> [APPLY=1]"; exit 2; }
	@bun apps/api/scripts/import-v1.ts --dump "$(DUMP)" --report "$(REPORT)" $(if $(APPLY),--apply) $(if $(ALLOW_OTHER_ORIGINS),--allow-other-origins) $(if $(REPLACE),--replace)

# The figures behind /data (apps/api/src/jobs/data-figures): one query per figure against the database of DATABASE_URL,
# read-only, into the file the page reads. DATE=YYYY-MM-DD sets the day of the run (the period is the 12 months before).
DATA_OUT ?= apps/site/src/data/figures.json
data-figures: ## Write the yearly figures of /data: make data-figures [DATE=YYYY-MM-DD] [DATA_OUT=<file>] (DATABASE_URL)
	@test -n "$$DATABASE_URL" || { echo "usage: DATABASE_URL=<url> make data-figures"; exit 2; }
	@bun apps/api/scripts/data-figures.ts --out "$(DATA_OUT)" $(if $(DATE),--date $(DATE))

# A scratch MariaDB of v1's version, one shot (scripts/v1-mariadb.sh): started, given DUMP, asked SQL, dumped to OUT and
# removed, all in one command. Never the shared development MariaDB. Run it in a test slot, as every container of a lead:
# factory slot run -- make v1-mariadb DUMP=<file.sql[.gz]> SQL=<file.sql>
v1-mariadb: ## One-shot scratch MariaDB 11.4: DUMP=<file.sql[.gz]> restores, SQL=<file> runs, OUT=<file> DB=<db> dumps; then removed
	@scripts/v1-mariadb.sh

# Nothing on master deploys to production: v1 deploys from the branch v1 (docs/shipping.md section v1). The beta host
# is rolled by CI (.github/workflows/deploy-next.yml), never from a checkout.
deploy: ## No-op: CI rolls the beta host, v1 deploys from the branch v1
	@echo "nothing deploys from a checkout; CI rolls the beta host, v1 deploys from the branch v1"

# Probe production (v1) and the beta host (v9). Exits non-zero if any endpoint is down or unhealthy.
verify: verify-production verify-next ## Probe health: production (web + server + analytics) and the beta host

verify-production: ## Probe production health (v1: web + server + analytics)
	@curl -fsS $(SERVER_URL) >/dev/null
	@curl -fsS $(ANALYTICS_URL) >/dev/null
	@curl -fsS $(WEB_URL) >/dev/null
	@echo "production healthy"

# The probes retry every error for about 50 s, not only 5xx (curl's --retry skips a 404): the site's deploy runs beside the
# API's rollout, whose old container answers 503 until Traefik's next health check drops it, and a route the deploy has just
# moved answers 404 for a while.
PROBE_RETRY = --retry 10 --retry-delay 5 --retry-all-errors

# The v9 proof on one origin, the cutover's check and the beta host's (verify-next). /api/version names a v9 build by its commit
# (v1 has no such route); /room/* carries noindex on every host; a site page is noindex exactly on the beta host, which is kept out of search.
verify-v9: ## Probe a v9 origin (ORIGIN=<origin>): /api/health and /api/version (a v9 build); /room, and /room/x with noindex; the site pages 200, noindex only on the beta host
	@test -n "$(ORIGIN)" || { echo "==> ORIGIN=<origin> is required, e.g. make verify-v9 ORIGIN=$(NEXT_ORIGIN)"; exit 2; }
	@origin=$(patsubst %/,%,$(ORIGIN)); \
	beta=no; [ "$$origin" = "$(NEXT_ORIGIN)" ] && beta=yes; \
	probe() { \
	  headers=$$(curl -fsS $(PROBE_RETRY) -o /dev/null -D - "$$origin$$1") || { echo "==> $$origin$$1 did not answer"; exit 1; }; \
	  status=$$(printf '%s\n' "$$headers" | head -n1 | tr -d '\r'); \
	  case "$$status" in *" 200"*) ;; *) echo "==> $$origin$$1 answered $$status, not 200"; exit 1;; esac; \
	  noindex=no; printf '%s\n' "$$headers" | grep -qi '^x-robots-tag: *noindex' && noindex=yes; \
	  [ "$$noindex" = "$$2" ] || { echo "==> $$origin$$1 has X-Robots-Tag noindex: $$noindex, want $$2"; exit 1; }; \
	}; \
	curl -fsS $(PROBE_RETRY) -o /dev/null "$$origin/api/health" || { echo "==> $$origin/api/health did not answer 200"; exit 1; }; \
	curl -fsS $(PROBE_RETRY) "$$origin/api/version" | grep -Eq '"commit":"[0-9a-f]{7,40}"' || { echo "==> $$origin/api/version does not name a v9 build"; exit 1; }; \
	curl -fsS $(PROBE_RETRY) -o /dev/null "$$origin/room" || { echo "==> $$origin/room did not answer 200"; exit 1; }; \
	probe /room/x yes; \
	for path in $(NEXT_SITE_PATHS); do probe "$$path" "$$beta" || exit 1; done; \
	if [ "$$beta" = yes ]; then for path in $(BETA_ONLY_SITE_PATHS); do probe "$$path" yes || exit 1; done; fi; \
	echo "v9 healthy: $$origin (site noindex: $$beta)"

verify-next: ## Probe the beta host (v9): verify-v9 on $(NEXT_ORIGIN)
	@$(MAKE) --no-print-directory verify-v9 ORIGIN=$(NEXT_ORIGIN)
# The site's deploy (docs/shipping.md, Site): Alchemy (infra/alchemy.run.ts) puts make site's beta build on a Worker.
# Stage prod is the beta host with its routes, any pr-<n> stage a preview on workers.dev. CI runs both targets
# (deploy-site.yml) with CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID; a checkout has neither. --force: an unchanged
# tree would otherwise be skipped, and a deploy also repairs what somebody changed by hand.
SITE_STAGE ?= prod
SITE_CREDENTIALS = test -n "$$CLOUDFLARE_API_TOKEN" && test -n "$$CLOUDFLARE_ACCOUNT_ID" || { echo "==> CLOUDFLARE_API_TOKEN or CLOUDFLARE_ACCOUNT_ID unset: the site deploys from CI (deploy-site.yml)"; exit 2; }

# The production Worker (stage apex, after the beta) is deployed only from a build that is ready for the apex: Umami's tag
# for that host and no noindex. Its routes exist only with SITE_APEX_ROUTES=on, the cutover's switch (docs/shipping.md, Site).
site-deploy: ## Deploy apps/site: SITE_STAGE=prod (the beta host, then the production Worker) or pr-<n> (CI only; after the build)
	@$(SITE_CREDENTIALS)
	@test -f apps/site/dist/beta/_headers || { echo "==> no beta build at apps/site/dist/beta: build it first"; exit 2; }
	@if [ "$(SITE_STAGE)" = prod ]; then \
		test -f apps/site/dist/production/_headers && \
		grep -q 'data-domains="free-planning-poker.com"' apps/site/dist/production/index.html && \
		! grep -q 'noindex' apps/site/dist/production/index.html && \
		! awk '/^[^ ]/{all=($$0=="/*")} all' apps/site/dist/production/_headers | grep -qi noindex && \
		echo "==> production build: Umami data-domains=\"free-planning-poker.com\", no noindex" || \
		{ echo "==> apps/site/dist/production is missing, lacks Umami's tag for the apex, or says noindex"; exit 2; }; \
	fi
	@$(call step,arena gallery into the beta build (/arena/),bun run --filter '@fpp/arena' build && rm -rf apps/site/dist/beta/arena && cp -R apps/arena/dist apps/site/dist/beta/arena)
	@$(call step,alchemy deploy ($(SITE_STAGE)),bun run alchemy deploy infra/alchemy.run.ts --stage "$(SITE_STAGE)" --yes --force)
	@if [ "$(SITE_STAGE)" = prod ]; then \
		$(call step,alchemy deploy (apex),bun run alchemy deploy infra/alchemy.run.ts --stage apex --yes --force); \
	fi

site-destroy: ## Remove a preview: make site-destroy SITE_STAGE=pr-<n> (CI only; any other stage is refused)
	@printf '%s\n' "$(SITE_STAGE)" | grep -qE '^pr-[0-9]+$$' || { echo "==> refusing to destroy stage '$(SITE_STAGE)'"; exit 2; }
	@$(SITE_CREDENTIALS)
	@$(call step,alchemy destroy ($(SITE_STAGE)),bun run alchemy destroy infra/alchemy.run.ts --stage "$(SITE_STAGE)" --yes)

# The production URLs new or changed since the last deploy go to IndexNow (apps/site/scripts/indexnow.ts). The beta
# target skips; DRY_RUN=1 prints the list and sends nothing.
indexnow: ## Ping IndexNow with the URLs changed since the last deploy (lane site; DRY_RUN=1 lists them, SNAPSHOT=/SINCE=<file>)
	@bun apps/site/scripts/indexnow.ts $(if $(SNAPSHOT),--snapshot "$(SNAPSHOT)") $(if $(SINCE),--since "$(SINCE)") $(if $(DRY_RUN),--dry-run)

# The crawlers' access to /guide (r29 section 10): each of the three the edge must never block gets 200, not a redirect. Defaults to the beta
# host; deploy-site.yml runs it after the beta deploy. URL=<origin> probes another host.
URL ?= $(NEXT_ORIGIN)
# A recipe of $(call step) holds no comma, which would split its arguments. curl follows no redirect; no answer is 000.
bot-probe = url="$(URL)"; url="$${url%/}/guide"; failed=0; for bot in Googlebot OAI-SearchBot ClaudeBot; do \
	status=$$(curl -s -o /dev/null -w '%{http_code}' --max-time 30 -A "Mozilla/5.0 (compatible; $$bot/1.0; +https://free-planning-poker.com)" "$$url"); \
	printf '%-14s %s  %s\n' "$$bot" "$$status" "$$url"; \
	[ "$$status" = 200 ] || { echo "bot-probe: $$bot answered $$status for $$url; 200 is required" >&2; failed=1; }; \
	done; [ $$failed = 0 ] && echo "bot-probe: 3 crawlers get 200 for /guide"
site-bot-probe: ## Probe /guide as Googlebot, OAI-SearchBot and ClaudeBot: each must answer 200 (URL=<origin>, default the beta host)
	@$(call step,crawler access to /guide (bot-probe),$(bot-probe))

# Bounded tail of a production container's logs over SSH, then return. Never
# follows (-f). The container is matched by its Compose service label.
logs: ## Tail the last 200 lines of a production service's logs
	@ssh vps 'docker logs --tail 200 $$(docker ps -q --filter "label=com.docker.compose.service=$(SERVICE)" | head -n1)'
