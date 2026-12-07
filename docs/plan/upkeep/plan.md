---
product: free-planning-poker
title: Upkeep plan for free-planning-poker
decided:
  - date: 2026-12-06
    words: "The bounds below are defaults, this plan's, 2026-12-06. The owner has not set them."
---

# Upkeep plan: free-planning-poker

## Destination

- Figure: faults users hit in production with no shipped fix older than 14 days. Default, this plan's, 2026-12-06: the same, over the services that report `service.namespace` `free-planning-poker` (`fpp-api`, `fpp-room`, `fpp-site`, the names in its `packages/telemetry/src/names.ts`).
- Bound: 0 such faults at the weekly reading. Default, this plan's, 2026-12-06: 0; the owner has set no bound.
- How it is read: the weekly telemetry review over the last 7 days, over the product's services. Default, this plan's, 2026-12-06: the same.

## Appetite

- Issues a week: 3, at most 5. Default, this plan's, 2026-12-06: 3.
- Dollars a week: 2 USD, the most the telemetry review may spend in a week. Default, this plan's, 2026-12-06: 2, one review run at its per-run cap.

## Bounds

No-gos: a member files no Issue that touches these. Default, this plan's, 2026-12-06:

- auth
- payments
- data migrations
- a public API
- any file an open row of the product's other plans names: today the v9 rewrite's rows in free-planning-poker's `docs/plan.yaml`, which own their paths

## Members

- Production Analyst: files the telemetry review's findings into this plan, under its own actor, inside the Destination's figure.
- Basalt Maintainer: files library bumps into this plan, under its own actor. Applies here: free-planning-poker consumes basalt-ui and basalt-server.

## Reviewed

Not yet. The owner has neither set nor dated the bounds, and no words of his exist for them. Until then every default above stands as a default, and no bound is the owner's.
