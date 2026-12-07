# Reference Solution: Bike Rental

Complete solution for the [Bike Rental exercise](../../../../learning-path/01-object-oriented-design/01-object-oriented-thinking/exercises/01-bike-rental.md)
from [Stage 1, Lesson 01 — Object-Oriented Thinking](../../../../learning-path/01-object-oriented-design/01-object-oriented-thinking/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **20 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Discovery summary (the lesson's method, applied)

| Candidate | Filter verdict | Know / Do / Refuse |
|---|---|---|
| customer | Actor | sends messages; no system state in scope |
| bike | Domain object | knows id/model/availability; does rentOut/returnBike; refuses invalid transitions |
| hours / rate | Values | validated numbers inside owners/policy |
| booking (rental) | Domain object | knows customer/bike/hours; does start/finish/charge; refuses double-finish |
| price calculation | Collaborator | `RatePolicy` contract, owned by `HourlyRatePolicy` |

## Files

| Path | What it is |
|---|---|
| `src/bike.ts` | `Bike`: identity, model, guarded availability |
| `src/rate-policy.ts` | `RatePolicy` contract + `HourlyRatePolicy` |
| `src/rental.ts` | `Rental`: validated booking, delegated charge, start/finish collaboration |
| `tests/bike-rental.test.ts` | Delegation, lifecycle, and validation proofs |

## How each acceptance criterion is met

- **Bike transitions guarded:** `rentOut`/`returnBike` throw on invalid
  transitions; rental only *tells* the bike.
- **Delegated charge:** `Rental.totalCharge()` calls
  `ratePolicy.chargeFor(hours)` — a recording fake in tests proves the
  message and argument.
- **Lifecycle:** `finish()` returns the bike, marks finished, returns
  the charge once; second finish/restart throw.
- **Validation:** blank strings, non-whole/non-positive hours, and
  invalid rates rejected at construction (`RangeError`/`Error`).

## Alternatives rejected

- **God `RentalShop` service** manipulating bike flags — procedural in
  costume; availability rules would live in callers.
- **`Customer` class up front** — no customer behavior in requirements;
  the filter demotes it to actor (YAGNI until loyalty/accounts arrive).
- **Rate field multiplied inside `Rental`** — pricing knowledge fused
  into bookings; the policy collaborator keeps rate changes surgical.

## Honest limits

No overlapping-rental calendar, deposits, or late fees — each is a new
requirement that would add a responsibility (likely a new collaborator
object), which is precisely the discovery process this lesson teaches.
