# Example: Alarm System — DIP

A small, self-contained lab for
[Stage 3, Lesson 06 — DIP](../../README.md). Policy (when to alarm)
owns the contracts; hardware details depend inward on them.

## Run it

From this folder (`examples/alarm-system/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **9 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/alarm-system.ts` | Policy + policy-owned contracts (`SmokeSensor`, `AlarmDevice`) |
| `src/devices.ts` | Details: `Siren`, `StrobeLight` (depend inward) |
| `src/manual-smoke-sensor.ts` | Settable demo/test sensor behind the same contract |
| `tests/alarm-system.test.ts` | Order/fail-fast proofs, device honesty, swap proofs |

## What to notice, idea by idea

1. **Arrows point inward** — devices import the policy's contracts;
   the policy imports no concrete class.
2. **Swap is assembly-only** — siren ↔ strobe ↔ recording fake, policy
   source untouched (tests prove all three).
3. **Fail-fast sequencing** — no smoke ⇒ device never asked; asserted
   via recording fakes.
4. **Details differ freely** — idempotent siren vs. counting strobe
   behind one `activate()` promise.

## Try this before reading the tests

Predict, then run:

1. Smoke=false check — which collaborators are touched?
2. Swap Siren→StrobeLight at assembly — policy diff? (Target: none.)
3. Hand the policy literal fakes — what sequence do they log?
4. Where would a “phone dialer” detail attach? Which file edits?

## Honest limits of this lab

- Devices are in-memory teaching stand-ins; real drivers sit behind
  the same contracts (Stage 10 boundaries).
- `checkAndAlarm` is synchronous polling by design here; event-driven
  sensors would invert who initiates (callback contract) — a redesign
  conversation, not a detail swap.
- Assembly is manual wiring; containers are Stage 4.
