# Covered — Residex/Kevala Parity Plan

**Source of requirements:** Charisa Parsons' feedback email (RE: Residex/Kevala - AI Scheduler, July 2, 2026) and the feature commitments captured in Kalen's June 15, 2026 forward to Jason Childers.

**Owner:** Kalen von Olnhausen
**Date:** July 3, 2026
**Status:** Draft for review

---

## 1. Objective

Bring Covered to feature parity — or a credible, demo-able equivalent — on every Residex/Kevala capability Charisa Parsons called out as a reason to adopt that product, in time for a side-by-side evaluation against the Residex pilot (realistic August start). Working deadline for pilot readiness remains **end of July 2026**.

## 2. What Charisa loved about Residex (the parity targets)

1. **AI assistant ("Thea") handles employee call-outs**, with two sub-values:
   - Call-out accountability: the assistant tells the employee this is their 2nd/3rd call-out in 30 days, reminds them corrective action occurs at 3 in 30, and asks "do you still want to call out?" — creating a record managers can reference.
   - Boundary-setting: employees stop texting supervisors off-hours because the assistant is the intake point.
2. **Assistant builds the monthly schedule** and **never schedules anyone into overtime**.
3. **Methodical coverage-finding**: tries non-OT and on-call staff first, then everyone, then escalates to the appropriate manager if coverage isn't found.
4. **Acuity-based staffing via Yardi integration**: daily acuity awareness drives staffing targets, replacing the manual ~3x/week acuity pulls per community per license.
5. **Covershift scheduling** (designated backup-coverage days).

## 3. Where Covered stands today (July 2 dev update)

| Parity target | Covered today | Gap |
|---|---|---|
| Call-out intake + accountability | Callout triggers automatic eligible-staff alerts (push live, SMS pending carrier approval) | No structured call-out intake flow, no 30-day counter, no policy reminder/acknowledgment, no supervisor-boundary story |
| Monthly schedule, no OT | AI draft schedules with reasoning; OT warnings + hard block; state OT rules (CA daily tested; OR overlay open) | Weekly cadence only — monthly publish + acknowledgment committed but not built |
| Methodical coverage escalation | Eligible-staff alerts on callout | No tiering (non-OT first), no configurable delay, no automatic manager escalation |
| Acuity-based staffing | Snowflake read path already carries acuity (`RPT_CARE_SERVICE` care points) and staffing coefficients (`REF_CARE_COEFFICIENTS`) | No feature surfaces daily acuity-driven targets in the scheduler; today this data informs nothing user-visible |
| Covershift scheduling | Does not exist | Full build (committed June 15, Phase 1) |

Covered's nightly Snowflake refresh matches Charisa's stated preference: she flagged *real-time* acuity as a double-edged sword and was comfortable with a daily cadence.

## 4. Phases

### Phase 0 — Pilot gates already in flight (now → ~July 10)
Unchanged from the July 2 update; these gate everything below:
- Security/compliance final sign-off + live validation (incl. TeamSparq independent review decision — needs exec input).
- Pilot infrastructure and dev-to-pilot pipeline.
- SMS carrier approval (external; push notifications are the fallback).
- Backtest of hours/OT math against historical UKG payroll for the 5 pilot communities — extend scope to include the **OR regulation overlay** (Sheldon Park is OR and is Charisa's requested pilot site).

### Phase 1 — Demo-critical for Sheldon Park (July 6 → July 24)
Everything Charisa would look for in a side-by-side demo:
1. **Call-out intake & accountability** (SPEC F1) — the single loudest item in her email; new to this plan.
2. **Coverage-finding escalation tiers** (SPEC F2) — upgrades existing callout alerts to the Residex "methodical" pattern; absorbs the June 15 OT-tiered-notifications commitment.
3. **Acuity-based staffing targets v1** (SPEC F3) — read-only targets + variance surfaced in the scheduler; new to this plan.
4. **Covershift policy** (SPEC F4) — June 15 commitment, Phase 1.
5. **Monthly cadence: publish date + post-publication acknowledgment** (SPEC F5) — June 15 commitment, Phase 1.
6. **Split-shift / flexible shift shapes** (SPEC F6) — June 15 commitment, Phase 1; required for covershift handoffs and correct OT math.

### Phase 2 — During pilot (August)
- Employee "getting to know you" profiles (June 15 item 4).
- Role-based private notes with schedule indicators (June 15 item 5).
- Per-community tuning of escalation delays and notification tiers based on pilot feedback.
- Acuity v2: variance-driven suggestions feeding the AI draft-schedule engine (v1 is display-only).
- Backlog: direct shift-to-shift swaps, credential/certification expiration alerts.

### Cross-cutting (spans both phases)
- **Manager Portal settings** per community: covershift on/off, escalation tier delays, note visibility, weekly-vs-monthly cadence, acknowledgment requirements, call-out policy thresholds.

## 5. Milestones

| Date | Milestone |
|---|---|
| Jul 10 | Phase 0 gates closed or explicitly waived; SPEC F1–F6 signed off |
| Jul 17 | F1, F2, F4 feature-complete in dev; F3 targets visible in scheduler |
| Jul 24 | F5, F6 complete; end-to-end demo script rehearsed against Sheldon Park configuration |
| Jul 31 | Pilot go-live (5 communities), side-by-side comparison doc refreshed |
| August | Residex pilot runs in parallel; Phase 2 ships incrementally |

## 6. Risks

- **Solo developer + 6 features in 3 weeks.** Mitigation: F3 v1 is deliberately read-only; F2 builds on the existing alert pipeline; F5/F6 were already scoped June 15. Cut line if needed: F6 split-shift edge cases (ship behind its feature toggle), Phase-2 items stay Phase 2.
- **SMS carrier approval slips.** Call-out intake (F1) must be fully usable via the PWA + push alone; SMS is an enhancement, not a dependency.
- **Data quality:** AL/GH timecard miscoding and salaried hours absent from timecard facts could distort the OT backtest and acuity variance. Mitigation: backtest flags anomalies per community; acuity v1 shows source values so managers can sanity-check.
- **OR regulation overlay** is the most distinct state case and Sheldon Park is OR. Must be in the Phase 0 backtest, not discovered during the demo.
- **Policy accuracy (F1):** the 3-call-outs-in-30-days corrective-action rule must be confirmed against the current handbook and made configurable — Covered should never assert a policy HR hasn't verified.

## 7. Decisions needed (exec/Jason)

1. TeamSparq independent security review — proceed, and on what timeline relative to pilot go-live?
2. Confirm Sheldon Park joins the Covered pilot configuration (Charisa's request; Shelley Thompson also asked to participate).
3. HR confirmation of the call-out corrective-action policy text used in F1.

## 8. Success criteria

- Every row in §2 is demo-able in Covered by July 24 using Sheldon Park's real configuration (aggregate acuity, OR rules, covershift days).
- Schedulers at pilot communities stop manual acuity pulls within the first month.
- Zero OT scheduled by the engine without an explicit human override, verified by the backtest.
- Call-out volume routed through Covered (not supervisor texts) is measurable from week 1 of the pilot.
