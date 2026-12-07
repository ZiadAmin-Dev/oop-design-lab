# Reference Solution: Rental Vehicles

Complete solution for the [Rental Vehicles exercise](../../../../learning-path/02-relationships-and-dependencies/03-inheritance-design/exercises/01-rental-vehicles.md)
from [Stage 2, Lesson 03 — Inheritance Design](../../../../learning-path/02-relationships-and-dependencies/03-inheritance-design/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **12 tests passed, 0 failed**, `tsc --noEmit`
clean (this package enables `noImplicitOverride`).

## Files

| Path | What it is |
|---|---|
| `src/vehicle.ts` | Abstract `RentalVehicle` (plate invariant, shared days guard) + `Bicycle`/`Car`/`Van` |
| `src/fleet.ts` | Kind-blind registry + sorted quoting through base references |
| `tests/rental-vehicles.test.ts` | Per-kind pricing, shared-guard uniformity, fleet proofs |

## How the contract is honored

| Promise | Enforcement |
|---|---|
| Identical plate validation | Base constructor, once, for all kinds |
| Identical days precondition | Protected static `requireValidDays` reused by every `dailyPrice` |
| Finite ≥ 0 repeatable prices | Pure arithmetic per kind; tests assert stability across repeated calls |
| Kind-blind consumers | `Fleet` maps/sorts through `RentalVehicle` only — no `instanceof` |

## Alternatives rejected

- **Kind flag + switch pricing** — the §1 disease: every kind edits the center.
- **Duplicated days validation per subclass** — precondition drift waiting to happen.
- **Seasonal pricing baked into each subclass now** — speculative axis; a pricing-policy composition would earn its place when seasons actually arrive.

## Honest limits

Flat teaching rates; no insurance/seasonality axes (deliberate — §2.5's
composition conversation); plates are object identity here, with
registry-by-plate lookup local to `Fleet`.
