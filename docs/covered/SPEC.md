# Covered — Feature Specification: Residex Parity Set

Companion to [PLAN.md](./PLAN.md). Each feature traces to Charisa Parsons' July 2, 2026 feedback and/or the June 15, 2026 feature commitments. All features respect Covered's existing invariants: **aggregate-only data (no resident PHI in the app)**, **immutable audit trail**, **AI-explained / always human-published**, and **per-community configuration via the Manager Portal**.

---

## F1 — Call-out intake & accountability

**Trace:** Charisa item 1 ("TMs can call out to Thea"). New feature.

### Problem
Employees call out by texting supervisors — often off-hours, often continuing into unrelated questions — and nobody sees a running count, so "I didn't realize I had called out that much" surfaces only after the fact.

### Requirements
1. **Intake flow (PWA, push-first; SMS when carrier-approved).** A guided "Call out" flow: select shift → select reason (configurable list) → policy checkpoint (below) → confirm. Completing the flow immediately triggers the coverage workflow (F2). No supervisor involvement required to *initiate* a call-out.
2. **30-day rolling counter.** Count app-recorded call-outs per employee over a trailing 30-day window. Counter starts at zero at rollout (no historical backfill in v1; note this to managers).
3. **Policy checkpoint.** When the pending call-out would be the employee's 2nd or higher in the window, show before confirmation:
   - "This will be your Nth call-out in the last 30 days."
   - The community's corrective-action policy text (configurable; default references corrective action at 3 in 30 days — **exact wording pending HR confirmation**, see PLAN §7).
   - Explicit "Do you still want to call out?" confirm/cancel.
4. **Acknowledgment record.** The shown count, policy text version, and the employee's confirmation are written to the immutable audit trail, retrievable by managers for accountability conversations.
5. **Manager view.** Roster surface showing each employee's rolling count and links to acknowledgment records. Respects role visibility (supervisor+).
6. **Supervisor boundary.** Supervisors receive a *structured* notification (who, which shift, reason category, count) — never a free-text channel. In-app messaging to supervisors stays disabled for call-out flows.

### Configuration (Manager Portal)
- Policy threshold (default 3-in-30) and policy text, per community.
- Reason list, per community.
- Checkpoint trigger (default: from 2nd call-out).

### Acceptance criteria
- An employee completing a 3rd call-out in 30 days sees the checkpoint with "3rd", and the audit record proves what they saw and confirmed.
- Cancelling at the checkpoint records nothing against the counter and notifies no one.
- The coverage workflow (F2) fires within seconds of a confirmed call-out with no manager action.

---

## F2 — Methodical coverage escalation

**Trace:** Charisa item 3 (tiered coverage-finding, manager escalation); absorbs June 15 item 3 (OT-tiered notifications). Upgrades the existing callout → eligible-staff alert pipeline.

### Requirements
1. **Tier 1 — non-OT and on-call staff.** Notify eligible staff whose acceptance would **not** create overtime (state-aware, incl. OR overlay), plus staff designated on-call/covershift-backup for that day (F4). When the covershift toggle is on, backup staff are surfaced first within Tier 1.
2. **Tier 2 — everyone eligible.** After a configurable delay with no acceptance, notify all remaining eligible staff. Acceptances that would create OT are flagged and require manager approval (existing OT hard-block/override machinery).
3. **Tier 3 — manager escalation.** After a second configurable delay, notify the appropriate manager with a summary: shift details, who was contacted in each tier, responses received, remaining options (cross-department loan, agency booking — link to existing flows).
4. **First-accept wins.** Acceptance closes the shift and cancels outstanding notifications; late responders see "already covered."
5. **Transparency.** The shift record shows the full escalation timeline (who was notified when, in which tier) — this is the "methodical" behavior Charisa praised, made visible.

### Configuration (Manager Portal)
- Tier 1→2 and Tier 2→3 delays, per community (defaults: 30 min / 60 min; short-notice shifts compress proportionally).
- Escalation recipient role, per community.

### Acceptance criteria
- A simulated call-out with no responders escalates through both tiers and lands a manager summary at the configured times.
- No Tier 1 notification is ever sent to a staff member whose acceptance would create OT.

---

## F3 — Acuity-based staffing targets (v1: display-only)

**Trace:** Charisa item 4 ("most attractive feature for us in Oregon"). New feature; data already flows.

### Problem
Communities manually pull acuity ~3x/week per community per license to check staffing. The warehouse already has daily acuity; Covered doesn't surface it.

### Requirements
1. **Daily target computation.** A nightly job (after warehouse refresh) computes per-community, per-license, per-shift staffing targets from `RPT_CARE_SERVICE` care points (`Applicablescore`, `RecommendedCareLevel`) and `REF_CARE_COEFFICIENTS`, honoring universal floors (336 hrs/wk, 1278/1460 hrs/mo) and state overlays (OR multiplier for Sheldon Park).
2. **Scheduler surface.** The schedule view shows target vs. scheduled hours/FTE per shift/day with a simple status (met / under / over). Managers see the underlying inputs (aggregate care points, coefficient version, refresh timestamp) so they can sanity-check — no resident-level data, consistent with the no-PHI design.
3. **Variance alert.** When the day's target moves by ≥ a configurable threshold (default 1.0 FTE) versus the published schedule, alert the scheduler/manager. This directly addresses Charisa's caveat: daily cadence with an explicit alert, not silent real-time churn.
4. **Explicitly out of scope for v1:** auto-adjusting schedules. Targets inform humans; F3 v2 (Phase 2) feeds the AI draft engine.

### Acceptance criteria
- For a pilot community, the displayed target matches a hand-computed value from the same warehouse rows and coefficient seed.
- A coefficient or acuity change ≥ threshold produces exactly one alert per community per day.
- Manual acuity pulls are unnecessary for pilot communities (validated with schedulers during the pilot).

---

## F4 — Covershift policy

**Trace:** Charisa item 5; June 15 item 2 (committed, Phase 1). Community toggle, **off by default**.

### Requirements
1. **Designated backup-coverage days.** Managers assign employees covershift (backup) duty for specific days; assignments appear on the employee's schedule as a distinct shift type (not counted as worked hours unless activated).
2. **Fair rotation.** The assignment UI shows per-employee covershift counts over a rolling window and warns on imbalance; the AI draft engine distributes covershift days evenly among eligible staff.
3. **Callout integration.** When a call-out (F1) occurs on a day with designated backup, the backup is Tier-1-first in F2. Activating a backup converts the covershift to a worked shift with correct hours/OT math (depends on F6 for partial/handoff shapes).
4. **Employee clarity.** Employees see upcoming covershift days, what activation means, and get notified immediately on activation.

### Acceptance criteria
- With the toggle on, a call-out on a covered day notifies the designated backup before anyone else.
- Rotation report shows assignment counts per employee; the draft engine never assigns covershift to someone already at an hours/OT boundary.

---

## F5 — Monthly publishing + post-publication acknowledgment

**Trace:** Charisa item 2 (monthly schedule); June 15 item 6 (committed, Phase 1). Community toggle (weekly remains default).

### Requirements
1. **Monthly cadence.** Per-community schedule cadence setting: weekly (current) or monthly with a configurable publish day (e.g., the 25th for the following month). The AI draft engine, "what changed" diffs, and build-from-last-period all operate at the configured cadence.
2. **No-OT guarantee at monthly horizon.** Engine constraint validation runs across the full month, including cross-week boundaries and state rules (OR overlay), so a monthly draft never contains engine-scheduled OT. Verified in the Phase 0 backtest.
3. **Post-publication change acknowledgment.** After publish, any change touching an employee's shifts generates an acknowledgment request (push/SMS). The employee approves or flags; managers see acknowledgment status per change (pending / acknowledged / flagged) on the schedule.
4. **Escalation.** Unacknowledged changes older than a configurable window surface to the manager.

### Acceptance criteria
- A community switched to monthly publishes a full-month schedule on its configured day with zero engine-scheduled OT.
- Editing a published shift creates an acknowledgment request; the manager dashboard reflects the employee's response in real time.

---

## F6 — Flexible shift shapes (split shifts, handoffs)

**Trace:** June 15 item 1 (committed, Phase 1, high priority; feature toggle, no community toggle). Prerequisite for F4 activation math.

### Requirements
1. **Split shifts.** A single employee-day may contain multiple non-contiguous segments (e.g., 6–10a and 4–8p); hours, breaks, and OT math treat segments correctly under each state's rules.
2. **Short shifts.** 2–4 hour shifts are first-class (creation, claiming, notifications, budget math).
3. **Coverage handoffs.** One shift may be fulfilled by multiple employees in sequence (employee B finishes employee A's shift); each portion attributes hours to the right person and the shift shows unified coverage status.
4. **Engine + OT integration.** The draft engine can propose these shapes where community patterns call for them; the OT hard-block evaluates the employee's true aggregate hours across all segments/portions.
5. **Feature toggle** (global, not per community) to de-risk rollout.

### Acceptance criteria
- Backtest: split-shift and handoff scenarios reproduce hand-computed hours/OT under CA daily-OT and OR rules.
- A handoff shift displays both employees with their portions everywhere the shift appears (schedule, claiming, dashboards, agency view).

---

## Dependency graph

```
F6 (shift shapes) ──► F4 (covershift activation math)
F1 (call-out intake) ──► F2 (escalation) ◄── F4 (backup-first in Tier 1)
F3 (acuity targets)  — independent; v2 feeds draft engine (Phase 2)
F5 (monthly publish) — independent; shares engine backtest with F6
```

Build order within Phase 1: **F6 → F1 → F2 → F4 → F5 → F3** (F3 can proceed in parallel any time; it touches the data layer, not the scheduling engine).
