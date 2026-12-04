# OTEL Migration — Sentry → ClickStack/HyperDX

Migration plan + supporting research for replacing Sentry with self-hosted OpenTelemetry (ClickStack/HyperDX on the VPS).

**Status:** Implemented. Producers are `apps/api` (`fpp-api`) and the room and site browsers via `@fpp/telemetry`; see the [PRD §4.1 note](PRD.md#41-producers).

**Audited / researched:** 2026-05-19.

---

## Files

| File | Role |
|-|-|
| [PRD.md](PRD.md) | The plan. Phases, scope, success criteria, risks, rollback. §4.1 (producers) is historical; its note names the current ones. **Read first.** |
| [01-sentry-audit.md](01-sentry-audit.md) | Inventory of every Sentry touchpoint across web/server/analytics. Parity checklist. |
| [02-target-stack.md](02-target-stack.md) | VPS ClickStack/HyperDX specifics: endpoints, ports, auth, 1Password paths. |
| [03-argo-reference.md](03-argo-reference.md) | Argo's pure-OTEL implementation. Template for fpp-server (same stack). |
| [04-research.md](04-research.md) | Latest OTEL/HyperDX state. Sentry→OTEL semantic mappings. Dual-run strategy. Versions pinned. |
| [05-observability-v2.md](05-observability-v2.md) | **Next phase.** Metrics + log-based events + typed taxonomy. Makes the multiplayer room measurable. Supersedes the "metrics out of scope" note below. |

---

## Reading order

**To read the design and what shipped:** PRD first. Its §4.1 is the pre-migration plan; the note under it names the current producers.

**Deployment knobs:** 02. **Sentry-to-OTEL mappings and gotchas:** 04.

**To extend later:** 04 first (state of the ecosystem), then PRD §11 (future work).

---

## Out of scope (intentional)

- **Umami web analytics** is a separate effort. Different tool (product analytics, not observability). Will be self-hosted on the VPS later. Not in this migration.
- **Custom dashboards** beyond one "errors per service" view — see PRD §2.
- **Metrics export.** Out of scope for the *migration* (v1). Now specced as the next phase — see [05-observability-v2.md](05-observability-v2.md).

---

## Owner

Johannes. Solo project, no review chain. fpp is on the PR-required denylist in the global SourceRoot config, so all non-trivial changes ship through a PR (CodeRabbit + CI + rebase-merge via admin bypass).
