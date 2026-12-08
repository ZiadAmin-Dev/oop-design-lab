# Exercise: Tailor Alterations

Apply Stage 4 Lesson 02 (Dependency Injection) in a new domain. A
complete reference solution is always provided under
[`solutions/`](../../../../solutions/04-dependency-management-and-di/02-dependency-injection/01-tailor-alterations/README.md)
— compare your form choices and tests against it.

## Roadmap location

- **Stage / topic:** 4 — Dependency Management & DI / 02 Dependency Injection
- **Prerequisites:** [Lesson 02 — DI](../README.md),
  [Lesson 01 — Dependency Fundamentals](../../01-dependency-fundamentals/README.md),
  Stage 3 Lesson 06 (DIP)
- **Reference pages:**
  [glossary](../../../../docs/glossary/glossary.md),
  [TypeScript quick reference](../../../../reference/typescript-quick-reference.md)

## Scenario — the desk that wires itself wrong

A tailor's alteration desk constructs its fabric-stock object,
measuring service, label printer, and a payment gateway inside its
own class; the audit trail is a global log every module writes to
whenever it remembers. Customers who want to pay cash vs card cannot
be served by the same desk, tests need the real measuring catalog,
and nobody can say — from the desk's signature — what it needs.

## Requirements

Rebuild with justified forms (plus tests):

- **Constructor injection** for the always-required core:
  `FabricStock` (`available`/`reserve`, in-memory impl),
  `MeasuringService` (`measure(code)` → label + fee, catalog impl:
  COAT/DRESS/SHIRT, unknown refused), `LabelPrinter` (memory impl);
- **Property injection** for the optional `AuditLogger`: repairs
  complete with none attached; setting/replacing after construction;
  successes only are logged;
- **Method injection** for payment: `completeAlteration(..., payment)`
  — per-customer gateway, nothing stored on the desk;
- **Composition Root** `createTailorShop(seed)`: the one manual
  wiring place, returning the desk plus inspectable stand-ins;
- Sequencing: measure → fabric check → charge measured fee →
  reserve → print → audit. Every refusal touches nothing.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- No Service Locator/global registry, no container library.
- The desk must not construct collaborators or accept caller-supplied
  prices — the fee comes from measuring.
- Justify each form in one line in your reflection (§2.3 questions).

## Your tasks

1. For each dependency, answer Diagram 03's questions in order.
2. Contracts + stand-ins; desk with the three forms.
3. Composition Root wiring; fakes drive the desk unchanged.
4. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Missing constructor collaborator rejected at birth.
- [ ] Loggerless completion works; attached logger records successes only.
- [ ] One desk, two per-job gateways both complete jobs.
- [ ] Unknown garment / short fabric / declined payment leave no traces.
- [ ] `createTailorShop` returns a ready, audited desk.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — required every job means constructor</summary>

Ask Diagram 03's first question per dependency. Fabric, measuring,
printer: yes → constructor, fail-fast, immutable.
</details>

<details>
<summary>Hint 2 — optional means property, honestly partial</summary>

The logger's absence is a legal state; expose `hasAuditLogger` and
let the desk run loggerless — then prove both states in tests.
</details>

<details>
<summary>Hint 3 — per-customer means method parameter</summary>

Payment is chosen at the counter per garment: parameter of
`completeAlteration`, guarded non-null, never a stored field.
</details>

<details>
<summary>Hint 4 — one root knows concretes</summary>

`createTailorShop` constructs stand-ins, constructor-injects the
core, setter-injects the logger, and returns everything inspectable.
</details>

## Suggested tests

- Behavior to prove: form lifetimes (birth, optional, per-call).
- Edge cases: unknown garment code, short fabric, decline-then-retry,
  logger replacement, invalid inputs, null collaborators/gateway.

## Reflection

- Defend each form choice with §2.3's questions. Where would you
  *move* a dependency if its requirement changed (e.g., logger
  becomes mandatory)?
- What would a container automate here — and what would it hide?
- A discount policy arrives per customer: constructor, property, or
  method — and why? How does your desk stay untouched?

## Reference solution

Always provided: [Tailor Alterations reference solution](../../../../solutions/04-dependency-management-and-di/02-dependency-injection/01-tailor-alterations/README.md)
— `solutions/04-dependency-management-and-di/02-dependency-injection/01-tailor-alterations/`
with its own `package.json`, `src/`, and `tests/tailor-alterations.test.ts`
(8 tests passing, typecheck clean).
