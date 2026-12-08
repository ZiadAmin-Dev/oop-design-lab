# Lesson: Dependency Injection — Supplying Dependencies Instead of Grabbing Them

DI is the mechanism that delivers Lesson 06's direction rule at
runtime: callers *supply* collaborators; objects never construct or
fetch their own. Three forms — constructor, property, method — are
chosen by *lifetime*, not habit.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 4 — Dependency Management & Dependency Injection
- **Topic folder:** `learning-path/04-dependency-management-and-di/02-dependency-injection/`
- **Prerequisites:** [Lesson 01 — Dependency Fundamentals](../01-dependency-fundamentals/README.md)
  (inventory, two faces, classification) and Stage 3, Lesson 06 (DIP —
  the direction rule this lesson mechanizes).
- **Reference pages:**
  [glossary](../../../docs/glossary/glossary.md),
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [class diagram notation](../../../reference/uml/class-diagrams.md)

**By the end of this lesson you should be able to:**

- define DI precisely (external supply instead of self-acquisition)
  and separate it from DIP and from Inversion of Control;
- choose constructor vs property vs method injection by dependency
  lifetime — required/optional/per-call — and state each form's risk;
- wire a whole graph by hand in a Composition Root and say exactly
  what a container would automate (and what it would hide);
- diagnose the Service Locator pattern and why its graph lies;
- keep injection honest: fail-fast completeness, no partial required
  state, no stored transient dependencies.

---

## 1. Problem / motivation

Repair shop, two flawed first versions:

```typescript
// A — self-construction: every collaborator welded inside
export class RepairDesk {
  private parts = new InMemoryPartsStock({ Chain: 3 });   // concrete news
  private scanner = new CatalogDiagnosticScanner();

  bookRepair(/* … */) {
    const payment = Registry.get<PaymentGateway>("payment"); // B — locator pull
    payment.charge(/* … */);
  }
}
```

Version A welds the desk to today's stand-ins: tests must use the
real catalog, a database stock means surgery, and the audit logger is
a global everyone writes to “when they remember”. Version B (the
`Registry` pull inside the method) looks looser — the signature lies:
nothing in `bookRepair`'s parameters admits a payment dependency
exists, the graph cannot be read from the code, and swapping the
gateway means fighting global state in every test.

**Pause and predict:** who *should* decide which parts stock, scanner,
and gateway a desk uses — the desk, a global registry, or the code
that assembles the shop? And *when*: at birth, after birth, or each
call? The next two answers are DI's whole vocabulary.

---

## 2. Concept explanation

### 2.1 DI precisely

> **Dependency Injection:** an object receives its dependencies from
> an external caller (constructor parameter, setter/property, or
> method parameter) instead of constructing or fetching them itself.

Three nearby terms, kept distinct:

| Term | Question it answers | In one line |
|---|---|---|
| **DIP** (Stage 3, Lesson 06) | *Direction* — who depends on whom | policy and details both depend on policy-owned contracts |
| **DI** (this lesson) | *Supply* — who provides the instances | the assembler hands collaborators in; nothing is grabbed |
| **IoC** (Inversion of Control) | *Control* — who drives instantiation/flow | assembly/setup logic lives outside the objects (DI is its most common form; event callbacks are another — preview only) |

DIP without DI is a rule with no delivery van; DI without DIP
injects concretes into a welded graph — wiring speed, not looseness.

### 2.2 The three forms at a glance

| | Constructor | Property (setter) | Method |
|---|---|---|---|
| Supplied | at construction | after construction | per operation call |
| Object at birth | **complete** — unusable until wired | legally **partial** | complete (stored deps); transient dep never stored |
| Best for | required, every-operation deps | genuinely **optional** deps | per-call/transient deps; breaking cycles |
| Chief risk | constructor explosion (many params) | forgetting to set; mutable state | repeated plumbing; easy to assume-not-store wrongly |

### 2.3 Choosing by lifetime (Diagram 03's three questions)

Ask in order; first “yes” wins:

1. **Required for every operation? → constructor.** Fail-fast:
   nulls rejected at birth (the lab's stock/scanner/printer), fields
   immutable, no reachable half-wired object. A constructor growing
   past ~4–5 collaborators is a smell (§2.7): decompose the class or
   group related deps into a parameter object — do not escape to
   setters just to shrink the signature.
2. **Optional — operations work without it? → property.** The audit
   logger: settable/replaceable after construction (`setAuditLogger`);
   absence is a *documented legal state*, proven loggerless in tests.
   Property injection of a *required* dep creates a runnable-but-
   broken window — that is the form's named abuse.
3. **Chosen per call, or used by one operation? → method.** Payment
   per job: `bookRepair(..., payment)`. Nothing is stored, so two
   calls can legitimately use two gateways through one desk; the
   same shape breaks dependency cycles (a callback supplied by the
   caller mid-operation) when they are unavoidable.

### 2.4 Manual DI and the Composition Root

Somewhere, concretes must be chosen — that somewhere is the
**Composition Root**: the single assembly place (here
`createRepairShop()`) that constructs implementations and injects
them inward. Rules that keep it honest:

- exactly *one* (or few, clearly named) root per application graph —
  concretes named everywhere else is welding (§2.1 of Lesson 01);
- the root wires *all three forms* in the right order (construct
  core → set optionals), so partial states never reach business calls;
- tests get their own roots/fakes — the same function shape with
  stand-ins substituted, desk source untouched.

Hand-written roots are **manual DI**: legitimate, explicit, and —
at small graph sizes — clearer than any framework.

### 2.5 What a DI container would automate (and hide)

A container (third-party frameworks exist in every ecosystem) takes
registrations (“`PaymentGateway` → `StripePaymentGateway`”, lifetime:
transient/singleton) and resolves graphs on demand. It automates
exactly `createRepairShop()` — construction order, interface→impl
mapping, scope/lifetime enforcement.

Gains: assembly scales to hundreds of nodes; lifetimes enforced
mechanically. Costs: the graph leaves the source (configuration/
reflection/decorators instead of one readable function), missing
registrations fail at *runtime*, and the framework's conventions
become a dependency of their own (Lesson 01: external, volatile).
Rule used here: **manual root until the graph outgrows readability** —
then a container replaces the *root's internals*, never the
contracts or the forms.

### 2.6 Service Locator: the anti-pattern contrast

A **Service Locator** inverts DI's direction: objects *pull*
dependencies from a registry/global (`Registry.get("payment")`)
instead of receiving them. It feels decoupled and is the opposite:

- **Hidden:** signatures and graphs lie — §1B's `bookRepair` admits
  no payment dependency; refactoring tools cannot see the arrow.
- **Untestable honestly:** tests mutate global state; order-dependent.
- **Failure deferred:** a missing registration explodes mid-operation,
  not at assembly.

Locator ≠ container: a container resolving at the *root* and handing
finished objects inward is DI; pulling inside business operations is
the locator smell. (Locator retains one honest niche — legacy
glue at plugin seams — outside designed cores; out of scope here.)

### 2.7 Smells of dishonest injection

- **Constructor explosion:** 8 parameters — the class is doing too
  much; decompose before reaching for setters (§2.3.1).
- **Setter chains:** `desk.setX(a); desk.setY(b); …` for *required*
  deps — a locator with extra steps; partial state is reachable.
- **Stored transient:** method-injected dep saved into a field
  “for later” — per-call variation silently becomes stale state.
- **Locator pull / global registry:** §2.6.
- **Root sprawl:** concretes named outside the root — welding by
  a thousand cuts (Lesson 01's face-weld, relocated).

### 2.8 What DI does not solve

- It does not design the injected contracts (segregated? honest?
  — Lesson 03) nor place them at boundaries (database/mail/payment
  ports — Lesson 04).
- Injection does not remove dependencies (§2.2 of Lesson 01) — it
  makes them explicit and swappable; a bad graph wires bad faster
  under a container.
- Lifetimes/scopes deep-dives (per-request graphs, disposal) belong
  to backend architecture (Stages 9–10); here they are vocabulary.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/repair-shop/`](./examples/repair-shop/README.md).

### Step A — Constructor core: complete at birth (§2.3.1)

```typescript
export class RepairDesk {
  constructor(parts: PartsStock, scanner: DiagnosticScanner, printer: InvoicePrinter) {
    if (parts == null) throw new Error("A parts stock is required.");
    if (scanner == null) throw new Error("A diagnostic scanner is required.");
    if (printer == null) throw new Error("An invoice printer is required.");
    this.#parts = parts; this.#scanner = scanner; this.#printer = printer;
  }
}
```

No `RepairDesk` exists observably without its core — the test proves
each null rejected at birth.

### Step B — Property logger: legally partial (§2.3.2)

```typescript
#auditLogger: AuditLogger | undefined;          // absent is legal

public setAuditLogger(logger: AuditLogger): void {
  if (logger == null) throw new Error("An audit logger is required.");
  this.#auditLogger = logger;
}
public get hasAuditLogger(): boolean { return this.#auditLogger !== undefined; }
// …in bookRepair, after success only:
this.#auditLogger?.log(`BOOKED ${invoice}`);
```

Repairs complete loggerless (tested); attach/replace after
construction; failures are never audited as bookings.

### Step C — Method payment: supplied per job (§2.3.3)

```typescript
public bookRepair(bikeLabel: string, faultCode: string, partName: string,
                  partQuantity: number, priceCents: number,
                  payment: PaymentGateway): string {
  if (payment == null) throw new Error("A payment gateway is required.");
  const diagnosis = this.#scanner.diagnose(faultCode);        // refuse first
  if (this.#parts.available(cleanPart) < partQuantity) { /* … */ }
  const reference = payment.charge(priceCents);                // this call's gateway
  this.#parts.reserve(cleanPart, partQuantity);
  // …print invoice, audit success, return text
}
```

One desk, two gateways, two jobs — proven in tests; nothing stored.

### Step D — Composition Root: manual DI (§2.4)

```typescript
export function createRepairShop(initialStock = { Chain: 3, BrakePad: 4 }): RepairShopAssembly {
  const partsStock = new InMemoryPartsStock(initialStock);
  const scanner = new CatalogDiagnosticScanner();
  const printer = new MemoryInvoicePrinter();
  const auditLogger = new MemoryAuditLogger();
  const defaultPayment = new RecordingPaymentGateway();

  const desk = new RepairDesk(partsStock, scanner, printer);  // constructor form
  desk.setAuditLogger(auditLogger);                           // property form
  return { desk, partsStock, printer, auditLogger, defaultPayment };
}
```

This function is the only place most concretes are named; a
container (§2.5) would automate precisely it. The flow is drawn in
[`diagrams/02-repair-sequence.md`](./diagrams/02-repair-sequence.md);
form choice in [`diagrams/03-injection-forms.md`](./diagrams/03-injection-forms.md).

**Read the class diagram as:** "solid arrows = stored constructor
core; the audit edge = property-attached optional; the per-call
payment is an operation parameter (`bookRepair` pays via the
*argument*), so no field arrow exists — that absence is method
injection drawn honestly."

```mermaid
classDiagram
    class RepairDesk {
        -parts
        -scanner
        -printer
        -auditLogger
        +setAuditLogger(logger)
        +bookRepair(...) String
    }
    class PartsStock {
        <<interface>>
    }
    class DiagnosticScanner {
        <<interface>>
        +diagnose(code) Diagnosis
    }
    class InvoicePrinter {
        <<interface>>
        +print(text)
    }
    class AuditLogger {
        <<interface>>
        +log(message)
    }
    class PaymentGateway {
        <<interface>>
        +charge(cents) String
    }
    class CompositionRoot {
        <<function module>>
        +createRepairShop() Assembly
    }
    RepairDesk --> PartsStock : constructor
    RepairDesk --> DiagnosticScanner : constructor
    RepairDesk --> InvoicePrinter : constructor
    RepairDesk --> AuditLogger : property, optional
    RepairDesk ..> PaymentGateway : method, per-call
    CompositionRoot ..> RepairDesk : constructs + wires
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| §1A self-construction | Zero wiring code | Welded concretes; untestable time/catalog; surgery per swap | Rejected |
| §1B Service Locator pulls | Signatures look clean | Hidden deps; global-state tests; runtime-only failures | Rejected (§2.6) |
| **Chosen:** three forms by lifetime + manual root | Birth-completeness, honest optionality, per-call freedom; graph readable in one function | Form discipline; root to maintain | Chosen — each form justified per dependency |
| Constructor-for-everything | One form to learn | Frozen per-job payment; mandatory no-op loggers | Rejected: lifetime questions exist to be asked (§2.3) |
| Container-managed graph now | Automated assembly/scopes | Hidden graph; runtime registration failures; framework is a new external dep | Deferred until graph size pays (§2.5) |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. Constructor core: `PartsStock`, `DiagnosticScanner`,
   `InvoicePrinter` contracts + stand-ins; nulls rejected at birth.
2. Property form: optional `AuditLogger` via setter; loggerless
   booking legal; successes only logged.
3. Method form: `bookRepair(..., payment)` per-call gateway;
   missing gateway rejected before any collaborator is touched.
4. Sequencing: diagnose → parts check → charge → reserve → print →
   audit; every refusal leaves zero traces.
5. `createRepairShop(seed)`: wires constructor + property forms,
   returns the desk and every stand-in for inspection.

Build it in small steps:

1. **Classify lifetimes first.** Run Diagram 03's questions per
   dependency; write the answers before signatures.
2. **Constructor core + stand-ins.** Fail-fast birth; happy path
   through literal fakes.
3. **Property logger.** Prove loggerless *and* attached behavior;
   replacement semantics.
4. **Method payment.** Same desk, two gateways; decline leaves
   stock/printer/audit untouched.
5. **Root extraction.** Move every `new` of a concrete into
   `createRepairShop`; verify tests go green unchanged.

Final design: [`examples/repair-shop/src/repair-desk.ts`](./examples/repair-shop/src/repair-desk.ts)
(plus `composition-root.ts`, `parts-stock.ts`, `diagnostic-scanner.ts`,
`invoice-printer.ts`, `audit-logger.ts`, `payment-gateway.ts`,
`validation.ts`) with tests in
[`examples/repair-shop/tests/repair-shop.test.ts`](./examples/repair-shop/tests/repair-shop.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **13 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| DI claim | Test(s) |
|---|---|
| Constructor = complete at birth (§2.3.1) | each null core collaborator rejected at construction; wired desk books end-to-end |
| Property = legal partiality (§2.3.2) | loggerless booking succeeds; attaching records successes only; replacement drops the old logger; null setter rejected |
| Method = per-call supply (§2.3.3) | one desk completes jobs via two distinct gateways; null gateway refused before side effects |
| Refusals precede effects | unknown fault / short parts / declined payment: stock, printer, payment, audit all untouched |
| Root assembles honestly (§2.4) | `createRepairShop` desk books with audit attached; literal fakes drive the desk with no concrete news |
| Stand-in honesty | catalog copy-out diagnoses, seed validation, over-reserve refusal |

Edge cases deliberately covered: logger replacement, decline-then-
(next job) recovery via flag reset, code normalization (` chain `).
Not tested: container scopes/lifetimes, concurrent partial wiring —
named previews (§2.5/§2.8), Stage 9–10 material.

---

## 7. Design decisions and notes

- **Decision made:** constructor core (stock/scanner/printer),
  property optional logger, method-injected per-job payment, manual
  Composition Root; no container, no locator.
- **Alternatives rejected:** self-construction, locator pulls,
  constructor-for-everything, container-now — reasons in §4.
- **Local note:** [001-repairshop-di-forms](./design-decisions/001-repairshop-di-forms.md)
- **Design review in one breath:** for each dependency ask Diagram
  03's question aloud. A form you cannot justify by lifetime is a
  habit, not a design.

---

## 8. Common mistakes / code smells

- **Required deps via setter.** Partial objects reachable between
  construction and wiring (§2.3.2) — constructor, fail-fast.
- **Constructor explosion.** 8+ parameters (§2.7) — decompose the
  class; don't flee to setters/locators.
- **Locator in disguise.** `Registry.get` inside operations (§2.6) —
  signatures must admit every dependency.
- **Stored transient.** Method-injected gateway saved to a field
  (§2.7) — per-call means per-call.
- **Mandatory optional.** No-op logger/fake forced into constructor
  for a genuinely optional concern — property form exists (§2.3.2).
- **Root sprawl.** Concretes constructed across the codebase (§2.4) —
  one root names them; everything else imports contracts.
- **Container as first move.** Framework wiring before an inventory
  exists (Lesson 01 → §2.5) — automate a graph you have read.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. State DI, DIP, and IoC in one line each.
   <details><summary>Answer</summary>DIP: direction — policy and
   details depend on policy-owned contracts. DI: supply — assemblers
   hand collaborators in. IoC: control — instantiation/flow lives
   outside the objects (DI is its main form).</details>
2. The audit logger must become mandatory next quarter. What changes?
   <details><summary>Answer</summary>Move it to the constructor
   (§2.3.1): every operation now requires it, birth is fail-fast, and
   the Composition Root passes it alongside the core. The property
   window was payment for optionality that no longer exists.</details>
3. A teammate replaces the constructor core with `Registry.get(...)`
   calls “to shorten signatures”. Diagnose.
   <details><summary>Answer</summary>Service Locator (§2.6): deps
   vanish from the signature, the graph lies, failures move to
   runtime, tests fight global state. Shorter ≠ looser.</details>
4. Why is payment method-injected here rather than constructor-
   injected like the printer?
   <details><summary>Answer</summary>Lifetime (§2.3.3): payment is
   chosen per job/customer, not per desk — storing it would freeze a
   per-call choice. The printer is required for every operation.</details>
5. Small modification: repairs may be paid *in installments* by a
   financing service. Which form, which files?
   <details><summary>Answer</summary>Still per-job → method injection:
   a financing collaborator parameter (or a wider payment contract)
   on `bookRepair`; desk logic and root wiring of the core stay
   untouched — new runtime face at assembly only.</details>

Then do the exercise:
[01-tailor-alterations](./exercises/01-tailor-alterations.md) — choose
each form by lifetime and wire a manual root. Its complete reference
solution is always in
[`solutions/`](../../../solutions/04-dependency-management-and-di/02-dependency-injection/01-tailor-alterations/README.md).

---

## 10. Further reading and references

- [Glossary](../../../docs/glossary/glossary.md) — DI, IoC, locator rows
- Stage 4 companions:
  [Lesson 01 — Dependency Fundamentals](../01-dependency-fundamentals/README.md)
  (inventory before wiring),
  [Stage 3 Lesson 06 — DIP](../../../learning-path/03-design-principles/06-solid-dip/README.md)
  (direction before supply)
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [01-dependency-fundamentals](../01-dependency-fundamentals/README.md)
- Next lesson: [03-contracts-and-abstractions](../03-contracts-and-abstractions/README.md)

## Completion check

- [ ] I can state DI vs DIP vs IoC in one line each.
- [ ] I can choose a form by lifetime and name its risk.
- [ ] I can wire a graph by hand in a Composition Root.
- [ ] I can explain what a container automates and what it hides.
- [ ] I can diagnose Service Locator pulls on sight.
- [ ] I ran the tests and can explain all three form proofs.
- [ ] I completed the exercise with each form justified.
