# Reference Solution: Appliances

Complete solution for the [Appliances exercise](../../../../learning-path/00-oop-foundations/03-inheritance/exercises/01-appliances.md)
from [Lesson 03 — Inheritance](../../../../learning-path/00-oop-foundations/03-inheritance/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **14 tests passed, 0 failed**, `tsc --noEmit`
clean (this package enables `noImplicitOverride`).

## Files

| Path | What it is |
|---|---|
| `src/appliances.ts` | Abstract `Appliance`, `WashingMachine`, `Refrigerator` |
| `tests/appliances.test.ts` | Reports, validation, counter, and no-setter proofs |

## How each requirement is met

| Requirement | Design |
|---|---|
| Abstract base, shared invariants | Protected constructor validates serial + category once; counter increments last |
| Subclass validation before `super()` | Capacity/temperature guards run pre-super, so failures are never counted |
| Protected inheritance surface | `category` + `describeBase()` protected; `diagnosticReport()` public abstract |
| One override per kind | Reports reuse `describeBase()` and add only their own line |
| No outside assignment | `#private` fields + getters for serial and subclass fields (cast-assignment throws `TypeError`) |

## Alternatives rejected

- **Duplicated serial validation per subclass** — the exact duplication inheritance exists to remove; base guards run once for all.
- **Public fields for serial/capacity** — callers could rewrite identity after registration; `#private` + getter closes it at run time.
- **Counter incremented in each subclass** — three places to forget; the base constructor is the single counting point.

## Honest limits

One hierarchy level by design. A second variation axis (power source,
warranty) would strain single inheritance — the composition
conversation of Lesson 05.
