# Example: Payroll — Inheritance Design

A small, self-contained lab for
[Stage 2, Lesson 03 — Inheritance Design](../../README.md). One abstract
base contract (`monthlyPay()`), three specializations, one kind-blind
payroll service.

## Run it

From this folder (`examples/payroll/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **10 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`; `noImplicitOverride` enabled).
Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/employee.ts` | Abstract base: validated identity, shared guard, pay promise |
| `src/salaried-employee.ts` | Fixed salary specialization |
| `src/hourly-employee.ts` | Rate × recorded hours specialization |
| `src/commissioned-employee.ts` | Base + commission on recorded sales |
| `src/payroll-service.ts` | Kind-blind totals/payslips through base references |
| `tests/payroll.test.ts` | Per-kind math, shared guards, repeatability (history) proof |

## What to notice, idea by idea

1. **One contract, four promises** — finite ≥ 0 pay, repeatable until
   state changes, valid inputs accepted, identity invariants inherited.
2. **Validation before `super()`** — each kind refuses bad own-input
   before the base constructor counts/writes anything.
3. **Stateful kinds, pure queries** — `recordHours`/`recordSale`
   mutate; `monthlyPay()` only reads. The repeatability test pins it.
4. **No kind knowledge in the service** — totals dispatch per object.

## Try this before reading the tests

Predict, then run:

1. Hourly pay before any hours recorded — value? Is that a contract break?
2. Call `monthlyPay()` three times on a commissioned employee — values?
3. Invent an intern subclass that throws at zero hours — which promise dies?
4. Add “contractor tax treatment” as a wish — hierarchy or composition?

## Honest limits of this lab

- Pay rules are linear teaching stand-ins; real payroll has tax/pension
  axes deliberately left as the composition conversation (§2.5).
- Identity is by object; duplicate employee IDs across instances are
  a registry/persistence concern (Stage 10).
- One hierarchy level by design — depth is the smell being taught against.
