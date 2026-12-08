# Reference Solution: Tailor Alterations

Complete solution for the [Tailor Alterations exercise](../../../../learning-path/04-dependency-management-and-di/02-dependency-injection/exercises/01-tailor-alterations.md)
from [Stage 4, Lesson 02 — Dependency Injection](../../../../learning-path/04-dependency-management-and-di/02-dependency-injection/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **8 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/alteration-desk.ts` | Policy with constructor + property + method injection |
| `src/composition-root.ts` | Manual root: `createTailorShop()` wires the graph |
| `src/fabric-stock.ts` | Constructor core: contract + in-memory impl |
| `src/measuring-service.ts` | Constructor core: contract + catalog impl (fee source) |
| `src/label-printer.ts` | Constructor core: contract + memory impl |
| `src/audit-logger.ts` | Property-injected optional logger |
| `src/payment-gateway.ts` | Method-injected (per-job) payment contract + impl |
| `tests/tailor-alterations.test.ts` | Form-lifetime and refusal sequencing proofs |

## Form choices, justified

| Dependency | Form | Justification (§2.3 questions) |
|---|---|---|
| FabricStock, MeasuringService, LabelPrinter | constructor | Required for every job → complete at birth, fail-fast |
| AuditLogger | property (setter) | Optional; loggerless operation is legal |
| PaymentGateway | method | Chosen per customer/job; never stored |

## Alternatives rejected

- **Constructor for payment + mandatory logger** — freezes a
  per-customer choice into desk state; forces no-op loggers.
- **Global locator/registry** — dependencies leave the signature;
  the graph becomes fiction and tests fight global state.
- **Container library** — automates a readable 6-line root while
  hiding the wiring this lesson exists to teach.

## Honest limits

Manual root, in-memory stand-ins, no lifetimes/scopes. Property
injection's partial window is confined to the optional logger by
design; required deps are constructor-complete.
