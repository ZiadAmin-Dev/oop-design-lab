# Example: Office Devices — ISP

A small, self-contained lab for
[Stage 3, Lesson 05 — ISP](../../README.md). One fat interface problem,
four role contracts, two honest devices, two single-role services.

## Run it

From this folder (`examples/office-devices/`):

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
| `src/printable.ts` / `scannable.ts` / `faxable.ts` / `copyable.ts` | One-method role contracts |
| `src/basic-printer.ts` | Implements `Printable` only — no stubs, no lies |
| `src/all-in-one-printer.ts` | Implements all four roles honestly |
| `src/printing-service.ts` / `scanning-service.ts` | Clients depending on exactly one role each |
| `src/validation.ts` | Shared non-blank text guard |
| `tests/office-devices.test.ts` | Role honesty, per-role validation, fake-client proofs |

## What to notice, idea by idea

1. **Signing only what you can do** — `BasicPrinter` has no scan/fax
   members at all; the type system proves it in tests (`"scan" in printer === false`).
2. **Clients see one method** — services' dependency surface is a
   single-method interface; mismatched devices won't compile.
3. **Many roles, one class** — the all-in-one signs four contracts
   without any client depending on more than one.
4. **Growth is additive** — a future `Staplable` contract touches only
   devices that genuinely staple.

## Try this before reading the tests

Predict, then run:

1. Pass `BasicPrinter` to `ScanningService` — compile result?
2. Call each role on the all-in-one through its own reference — outputs?
3. Fax a malformed number — refused where, with what message?
4. Which single interface would §1's design have forced on the basic printer?

## Honest limits of this lab

- Device methods return formatted strings (no hardware I/O) — contract
  shape is the subject, transports are Stage 10 boundaries.
- Role contracts are deliberately one-method here; real roles bundle
  their natural method families (§2.6 of the lesson).
- Assembly is manual; containers are Stage 4.
