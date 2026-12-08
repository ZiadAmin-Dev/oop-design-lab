# Example: Repair Shop — Dependency Injection

A small, self-contained lab for
[Stage 4, Lesson 02 — Dependency Injection](../../README.md). One
repair desk demonstrating all three injection forms, each justified.

## Run it

From this folder (`examples/repair-shop/`):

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
| `src/repair-desk.ts` | Policy with constructor + property + method injection |
| `src/composition-root.ts` | Manual DI root: `createRepairShop()` wires the whole graph |
| `src/parts-stock.ts` | Constructor core: `PartsStock` contract + in-memory impl |
| `src/diagnostic-scanner.ts` | Constructor core: scanner contract + catalog impl |
| `src/invoice-printer.ts` | Constructor core: printer contract + memory impl |
| `src/audit-logger.ts` | Property-injected optional logger contract + impl |
| `src/payment-gateway.ts` | Method-injected payment contract + recording impl |
| `tests/repair-shop.test.ts` | Form proofs: fail-fast, loggerless, per-call gateways, root |

## What to notice, form by form

1. **Constructor** — desk cannot exist unwired; nulls rejected at birth.
2. **Property** — logger attached after construction; repairs work
   before (and without) it; successes only are logged.
3. **Method** — the same desk bills two different gateways in two
   calls; payment is never stored state.
4. **Composition Root** — `createRepairShop()` is the only file
   naming most concretes; everything else sees contracts.

## Try this before reading the tests

Predict, then run:

1. Construct the desk with a null scanner — when does it fail?
2. Book a repair with no logger set — what still works? what's absent?
3. Book two repairs through two different gateways — orders/refs?
4. Where would a container replace code? Which file? Which would it
   *not* replace (method-injected payment)?

## Honest limits of this lab

- Scopes/lifetimes (transient vs singleton instances) are previewed,
  not taught — no container enforces them here.
- Property injection's partial-state window is real but confined to
  the optional logger; required deps never live there.
- Manual wiring is deliberate at this size; the container trade-off
  (§2.5) is argued, not library-demonstrated.
