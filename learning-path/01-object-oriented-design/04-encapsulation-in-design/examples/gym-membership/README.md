# Example: Gym Membership — Encapsulation in Design

A small, self-contained lab for
[Stage 1, Lesson 04 — Encapsulation in Design](../../README.md). Business
rules live inside `Membership`; the front desk only finds and tells.

## Run it

From this folder (`examples/gym-membership/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **13 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/membership-plan.ts` | Immutable plan facts (name, fee, freeze limit), validated |
| `src/membership.ts` | Rules owner: freeze accounting/limits, lifecycle, entry, charge-by-status |
| `src/front-desk.ts` | Registry + telling coordinator (register/checkIn/freeze/cancel) |
| `tests/gym-membership.test.ts` | Limit, terminal-cancel, charge, and tell-don't-ask proofs |

## What to notice, idea by idea

1. **Rules beside state** — freeze limit logic exists once, inside the
   only method allowed to change freeze state.
2. **Terminal means terminal** — after `cancel()`, entry/freeze/
   unfreeze/re-cancel all refuse *from the membership*.
3. **Tell, Don't Ask** — `FrontDesk.checkIn` never reads `status`;
   it tells `enterGym()` and forwards the outcome.
4. **Inspection stays available** — status/daysUsed/charge are readable
   for display; mutation exists only as guarded behavior.
5. **No setters for domain state** — there is no door that manufactures
   invalid memberships (plan fee can't be cast-assigned either).

## Try this before reading the tests

Predict, then run:

1. Freeze 25, unfreeze, freeze 6 more (limit 30) — allowed or refused?
2. Cancel, then try freeze — which class throws, with what words?
3. Monthly charge while frozen vs. active vs. cancelled?
4. Rewrite `checkIn` the Ask way in a scratch file — how many rule
   copies appear if entry policy grows a second condition?

## Honest limits of this lab

- Freeze accounting is per membership lifetime (no calendar years) —
  a simplification noted in the lesson; real proration is a policy
  evolution, not a structural change.
- No payments or attendance logging — external collaborators for
  later stages, behind their own contracts.
- Plan changes mid-membership (upgrades) are out of scope: plan is a
  fixed collaborator fact here.
