# Ticket: notification strategy

- `Status`: done
- `Owner`: planning-agent
- `Priority`: P2
- `Created`: 2026-03-22
- `Related`: `docs/planning/product-brief.md`

## Goal

Decide whether the product should stay dashboard-only for now or add notifications later under explicit conditions.

## Why now

The product already preserves handoff items locally. The remaining question is whether surfacing them in the dashboard is enough for operator trust, or whether a later notification layer is justified once the review loop proves itself.

## Scope

- Compare dashboard-only surfacing, local notifications later, and a deferred revisit gate
- Define the tradeoffs for operator trust, surprise, and maintenance burden
- Capture the decision before any notification implementation starts

## Decision

Keep notifications out of scope for the current product stage.

The product should rely on dashboard surfacing, filtering, search, and triage as the primary review loop. That is the lowest-surprise path, it stays fully local-first, and it avoids training operators to depend on alerts that may fire at the wrong time or with stale context.

## Option Review

### Dashboard Only

This is the current default and the recommended path.

It keeps attention inside the local UI, preserves operator control, and fits the existing product shape. The downside is that a user still needs to open the dashboard, so this option depends on the dashboard being easy to scan and filter.

### Local Notification Later

This stays deferred, but it is the only notification path worth revisiting in the future.

If notifications are ever added, they should remain local-only and user-controlled. That means no hosted alerting, no daemon that reaches outside the local machine, and no background behavior that the operator cannot inspect or stop.

### Future Defer With Conditions

This is the explicit gate for moving notifications back into scope.

The product should not promote notifications until the dashboard loop is clearly insufficient and the notification can be implemented without surprising behavior. The burden of proof is on the notification proposal, not on the current dashboard loop.

## Promotion Criteria

Only revisit notifications if all of the following are true:

- users repeatedly miss urgent human items even after using dashboard filters and search
- the local review loop is proven stable enough that a notification would reduce misses rather than add noise
- the notification can stay local-first and fully user-controlled
- the implementation can avoid background behavior that is hard to inspect, debug, or disable
- the proposed alert has a clear trigger, clear severity, and a clear dismissal story

## Done When

- The next implementation agent knows notifications stay out of scope for now
- The conditions for revisiting notifications are explicit and testable
- Product risks around noisy alerts, stale signals, and accidental background behavior are documented

## Notes

- This is a planning-heavy ticket, not a default implementation ticket
- Keep local-first, operator trust, and low surprise as the primary constraints
- Do not implement OS notifications, background daemons, or hosted alerting in this ticket

## Updates

- 2026-03-22: Backlog ticket created from the current product plan.
- 2026-03-22: Decision recorded as dashboard-only for now, with notification promotion gated by repeated missed items and a local-only implementation path.
