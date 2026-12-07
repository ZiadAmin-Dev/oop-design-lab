# Lesson: Cohesion and Coupling

Cohesion and coupling: high cohesion, tight/loose coupling, change
propagation, and the trade-offs between them.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 1 — Object-Oriented Design Fundamentals
- **Topic folder:** `learning-path/01-object-oriented-design/03-cohesion-and-coupling/`
- **Prerequisites:** [Lesson 02 — Responsibilities and Boundaries](../02-responsibilities-and-boundaries/README.md)
  (this lesson measures the boundaries that lesson drew).
- **Reference pages:**
  [GRASP](../../../reference/design-principles/grasp.md),
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- judge cohesion: do a class's methods and data belong together?
- judge coupling: how much does each class depend on others' details?
- predict change propagation from a diagram before editing code;
- loosen coupling with contracts injected at construction (without
  hiding real dependencies);
- recognize when tight coupling and low cohesion are *intentional*
  and cheap, instead of sins.

---

## 1. Problem / motivation

Billing, first version — one class that does everything:

```typescript
export class InvoiceManager {
  lines: { description: string; price: number; quantity: number }[] = [];

  addLine(description: string, price: number, quantity: number) { /* ... */ }
  subtotal() { /* sum lines */ }
  taxAmount() { return this.subtotal() * 0.1; }        // VAT is 10%... today
  total() { return this.subtotal() + this.taxAmount(); }
  formatReceipt() { /* text layout, currency symbols... */ }
  sendByEmail(receipt: string) { /* SMTP connection logic... */ }
  saveToDatabase() { /* SQL strings... */ }
}
```

Now the week arrives: VAT rises to 14%, receipts need a new layout,
delivery moves from email to an in-app inbox. Three changes, three
different *reasons* — all landing in `InvoiceManager`, which also
happens to own line validation. Worse, testing `total()` drags in the
email and database code paths (or greenmail mocks of them).

**Pause and predict:** tax law changes on Monday. In this design, what
else must be re-tested before you dare deploy the one-line fix?

Two measurable diseases cause this pain, and this lesson names both:

- **Low cohesion** — unrelated jobs fused in one class (Stage 1
  Lesson 02's responsibilities, now measurable).
- **Tight coupling** — the class depends on *details* (concrete
  mechanisms) everywhere, so changes ripple across the whole diagram.

---

## 2. Concept explanation

### 2.1 Cohesion: do the parts belong together?

**Cohesion** measures how strongly the responsibilities, data, and
methods *inside one class* belong together.

- **High cohesion:** everything serves one job. `VatTaxPolicy` knows
  rates and computes tax — nothing else. Change its world, change one file.
- **Low cohesion:** unrelated jobs share a class. `InvoiceManager`
  computes lines *and* formats *and* sends *and* persists: four jobs,
  four change reasons, one file.

Quick test: describe the class in one sentence without “and”.
“Computes tax from a rate” ✔. “Stores lines, computes tax, formats
receipts, sends email” ✘ — that “and” list *is* the cohesion report.

### 2.2 Coupling: how much do classes depend on each other?

**Coupling** measures dependence *between* classes: what must change
in A when B changes?

| Coupling kind | Shape | Change ripple |
|---|---|---|
| **Tight** (concrete) | A constructs/uses `new SmtpSender()`; A knows VAT format, receipt layout | Change the mechanism → edit A. Test A → need real mechanisms or mocks of internals |
| **Loose** (contract) | A receives `InvoiceSender` (interface) at construction | Swap implementations → A untouched. Test A → pass fakes |

Loose coupling is not “no dependencies” — `BillingService` still needs
*a* tax policy; it needs *any* tax policy. The dependency moves from
`class` to `contract`, and that is the whole trick (§2.4).

### 2.3 Change propagation: coupling made visible

Draw dependencies as arrows. Then ask the only question that matters:
**“If this box changes internally, which arrows force edits?”**

- Tight diagram: `BillingService → concrete Vat/Plain/Smtp` — three
  arrows, three edits per mechanism change, tests coupled to all three.
- Loose diagram: `BillingService → TaxPolicy/InvoiceFormatter/InvoiceSender`
  contracts — mechanisms change behind arrows; the service is edited
  only when the *workflow* changes.

[`diagrams/03-tight-vs-loose-coupling.md`](./diagrams/03-tight-vs-loose-coupling.md)
draws both. Coupling you cannot draw, you cannot reason about.

### 2.4 Loosening coupling without hiding dependencies

The lab's pattern, end to end:

1. **Name the contract** at the variation point (`TaxPolicy`,
   `InvoiceFormatter`, `InvoiceSender`) — small, caller-first (Stage 0,
   Lesson 03 Abstraction).
2. **Inject it** at construction; store it `#private`.
3. **Depend only on the contract** in the consumer — no `new` of
   concretes inside, no kind checks, no reaching into internals.

Dependencies stay *visible* (constructor parameters name them all) —
loose coupling must never mean hidden coupling via globals or static
reach-ins, which only make the diagram lie.

### 2.5 The trade-off, honestly

Loose coupling and high cohesion are not free:

- contracts and injection wiring are up-front cost;
- indirection makes call flows longer to trace;
- an interface with one implementation and no variation coming is
  ceremony (Stage 0's YAGNI warning).

The judgment call: **pay coupling cost where change is likely**
(tax law, formats, delivery channels — all volatile here), stay
direct where the dependency is stable and singular. Coupling is a
budget to spend deliberately, not a sin to confess.

### 2.6 What cohesion/coupling do not solve

- High cohesion with a wrong boundary is still wrong: four perfectly
  cohesive classes can embody the wrong decomposition (Lesson 02's
  seam analysis decides *which* cohesive pieces exist).
- Loose coupling does not remove domain knowledge: `BillingService`
  still must know checkout happens after tax, before sending.
- These are *measures*, not rules to maximize blindly — every
  decoupling decision trades against simplicity (§2.5).

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/billing/`](./examples/billing/README.md). Features are the
§1 manager's, restructured: same behavior available, opposite structure.

### Step A — Cohesive pieces, each with one sentence

```typescript
// Invoice: owns lines and subtotal. Nothing else.
export class Invoice {
  #lines: MutableLine[] = [];
  public addLine(description: string, unitPrice: number, quantity = 1): void { /* guards + merge */ }
  public get subtotal(): number { /* computed from lines */ }
}

// TaxPolicy: owns the tax rule. Nothing else.
export interface TaxPolicy { taxFor(subtotal: number): number; }
export class VatTaxPolicy implements TaxPolicy {
  constructor(ratePercent: number) { /* validated 0..100 */ }
  public taxFor(subtotal: number): number {
    return subtotal * (this.#ratePercent / 100);
  }
}

// InvoiceFormatter: presentation only.
export interface InvoiceFormatter {
  format(invoice: Invoice, taxAmount: number, total: number): string;
}
```

### Step B — The coordinator depends on contracts only

```typescript
export class BillingService {
  #taxPolicy: TaxPolicy;
  #formatter: InvoiceFormatter;
  #sender: InvoiceSender;

  constructor(taxPolicy: TaxPolicy, formatter: InvoiceFormatter, sender: InvoiceSender) {
    if (taxPolicy == null) throw new Error("A tax policy is required.");
    if (formatter == null) throw new Error("An invoice formatter is required.");
    if (sender == null) throw new Error("An invoice sender is required.");
    this.#taxPolicy = taxPolicy;
    this.#formatter = formatter;
    this.#sender = sender;
  }

  public checkout(invoice: Invoice): string {
    if (invoice.lineCount === 0) {
      throw new Error("An empty invoice cannot be checked out.");
    }

    const taxAmount = this.#taxPolicy.taxFor(invoice.subtotal);
    const total = invoice.subtotal + taxAmount;
    const receipt = this.#formatter.format(invoice, taxAmount, total);

    this.#sender.send(receipt);
    return receipt;
  }
}
```

VAT rises? New `VatTaxPolicy(14)` at assembly — service untouched.
Receipt layout changes? New formatter — service untouched. Delivery
moves inbox-ward? New sender — service untouched. Each mechanism
change now edits exactly one class, and tests swap fakes for all
three contracts at once (§6's recording call log proves the sequence).

**Read the class diagram as:** "five cohesive boxes. The service's
arrows point only at contracts; every concrete class stands behind
its own contract, changeable alone."

```mermaid
classDiagram
    class Invoice {
        -lines
        +addLine(description, unitPrice, quantity) void
        +subtotal number
        +lines InvoiceLine[]
    }
    class TaxPolicy {
        <<interface>>
        +taxFor(subtotal) number
    }
    class VatTaxPolicy {
        +taxFor(subtotal) number
    }
    class InvoiceFormatter {
        <<interface>>
        +format(invoice, tax, total) String
    }
    class InvoiceSender {
        <<interface>>
        +send(receipt) void
    }
    class BillingService {
        -taxPolicy
        -formatter
        -sender
        +checkout(invoice) String
    }
    BillingService --> Invoice : checks out
    BillingService --> TaxPolicy : depends on contract
    BillingService --> InvoiceFormatter : depends on contract
    BillingService --> InvoiceSender : depends on contract
    TaxPolicy <|.. VatTaxPolicy
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| God `InvoiceManager` (§1) | One class to write initially | Low cohesion + tight coupling fused; every mechanism change edits & retests everything | Rejected: the lesson's disease, both halves |
| **Chosen:** cohesive pieces + contract injection | Each mechanism changes alone; fakes substitute in tests; workflow readable in one method | Wiring code; three small contracts to design | Chosen — variations here are real (law, layout, delivery) |
| Tight coupling but cohesive pieces (`BillingService` news up concretes) | Cohesion kept; no contracts | Service edited per mechanism change; tests need real Smtp-shaped objects | Half-fix: cohesion without loose coupling still ripples |
| Global/static service locator to “decouple” | No constructor lists | Dependencies vanish from the diagram — hidden coupling, worst trade | Rejected: loose on paper, maximally tight in reality |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `Invoice`: guarded lines (merge/reprice rules), copy-out snapshots,
   computed `subtotal`; knows nothing of tax/format/send.
2. `TaxPolicy` + `VatTaxPolicy(ratePercent)` validated 0–100.
3. `InvoiceFormatter` + plain-text implementation;
   `InvoiceSender` + recording log implementation.
4. `BillingService(policy, formatter, sender)`: null-guarded injection;
   `checkout` enforces non-empty, then tax → format → send, returning
   the receipt.

Build it in small steps:

1. **Cohesion pass.** List §1's manager methods by reason to change;
   draw one box per reason before coding any of them.
2. **Invoice alone.** Test its guards with no other class existing.
3. **Contracts + one implementation each.** Tax, format, send.
4. **Coordinator.** Sequence only; then the fake-collaborators test —
   predict the call log (`tax:30`, `format:1:31`, `send:RECEIPT`
   in the lab's numbers) before running.
5. **Ripple test.** Change VAT to 14 in a scratch assembly. Count the
   files edited (target: one constructor argument at the wiring site).

Final design: [`examples/billing/src/billing-service.ts`](./examples/billing/src/billing-service.ts)
(plus `invoice.ts`, `tax-policy.ts`, `invoice-formatter.ts`,
`invoice-sender.ts`) with tests in
[`examples/billing/tests/billing.test.ts`](./examples/billing/tests/billing.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **14 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| Idea | Test(s) |
|---|---|
| Cohesive `Invoice` | subtotal/merge after adds; invalid lines and repricing rejected unchanged; snapshot copies cannot corrupt |
| Cohesive `VatTaxPolicy` | percentage math incl. 0; rates outside 0–100 rejected |
| Cohesive formatter | exact receipt content from invoice + tax + total |
| Loose coupling (the key proof) | fake policy/formatter/sender drive checkout with an asserted call sequence — zero concrete classes involved |
| Fail-fast coordination | empty invoice throws; sender log stays empty |
| Construction guards | null policy/formatter/sender rejected |
| Sender isolation | recorded receipts handed out as copies |

Edge cases deliberately covered: free lines (price 0 legal), merge vs.
reprice distinction, empty-invoice refusal. Not tested: real tax law,
real delivery, persistence — each hidden behind its contract by design.

---

## 7. Design decisions and notes

- **Decision made:** five cohesive classes; `BillingService` depends
  only on three injected contracts; tax/format/delivery vary behind
  them; invoice state stays encapsulated (Lesson 02 rules).
- **Alternatives rejected:** god manager, cohesive-but-concrete
  service, static locator hiding — reasons in §4.
- **Local note:** [001-billing-cohesion-coupling](./design-decisions/001-billing-cohesion-coupling.md)
- **Design review in one breath:** put a finger on any box in the
  diagram and say its one-sentence job; then put a finger on any
  arrow and say which contract justifies it. Hesitation on either is
  the next refactor.

---

## 8. Common mistakes / code smells

- **Measuring lines, not reasons.** A short class with three reasons
  to change is low cohesion; a longer single-reason class is fine.
- **Concrete `new` inside consumers.** `new SmtpSender()` buried in
  the service welds it — injection at construction is the seam.
- **Hidden coupling.** Globals, static reach-ins, and service locators
  make diagrams lie: dependencies exist but are invisible. Loose
  coupling must stay *visible* coupling.
- **Contract per class, variation per none.** Interfaces with exactly
  one implementation and no change pressure are ceremony taxes (§2.5).
- **Reaching into collaborators.** Asking a formatter for the
  invoice's raw lines array, or a sender for its connection settings,
  re-tightens what contracts loosened.
- **God coordinator creep.** The service absorbing tax math “for
  convenience” re-fuses cohesion debt at the center (Lesson 02's warning,
  now measurable as arrows into concretes).
- **Maximizing looseness.** Decoupling stable, singular dependencies
  buys indirection with no ripple saved. Spend coupling budget where
  change is likely.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. VAT rises from 10% to 14%. Which classes change in the lab design —
   and which must not?
   <details><summary>Answer</summary>Only the assembly site passes
   `new VatTaxPolicy(14)`. `BillingService`, formatter, sender, and
   invoice are untouched — contracts absorb the change.</details>
2. A class stores lines, computes tax, formats receipts, and sends
   email. Cohesion verdict, in one sentence?
   <details><summary>Answer</summary>Low: four unrelated reasons to
   change fused in one class — describe it without “and” and you can't.</details>
3. Why is a static service locator *tight* coupling despite looking loose?
   <details><summary>Answer</summary>Dependencies become invisible but
   still absolute: consumers reach into a global registry, diagrams
   lie, and swapping implementations requires editing the registry
   and every reach-in. Visible injection is looser in practice.</details>
4. Tests pass email-shaped fakes to `BillingService` without touching
   SMTP. Which coupling kind did that prove?
   <details><summary>Answer</summary>Loose (contract) coupling: the
   service depends on `InvoiceSender`'s promise, so any implementation
   — recording fake included — substitutes freely.</details>
5. Small modification: receipts must also be *saved*. New class,
   existing class, or contract trip — decide with §2.5's budget lens.
   <details><summary>Answer</summary>A new cohesive collaborator
   (e.g. `InvoiceArchiver` behind its own contract) injected beside
   the sender. Saving is a new reason to change; it earns its own box
   rather than bloating the formatter or sender.</details>

Then do the exercise:
[01-grade-book](./exercises/01-grade-book.md) — split a grade god class
along cohesion seams and loosen its couplings. Its complete reference
solution is always in
[`solutions/`](../../../solutions/01-object-oriented-design/03-cohesion-and-coupling/01-grade-book/README.md).

---

## 10. Further reading and references

- [GRASP](../../../reference/design-principles/grasp.md) — Low Coupling,
  High Cohesion, Protected Variations named properly
- [Glossary](../../../docs/glossary/glossary.md) — cohesion, coupling,
  dependency definitions
- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  reading dependency arrows in §3
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [02-responsibilities-and-boundaries](../02-responsibilities-and-boundaries/README.md)
- Next lesson: [04-encapsulation-in-design](../04-encapsulation-in-design/README.md)

## Completion check

- [ ] I can judge cohesion by listing reasons to change.
- [ ] I can loosen coupling via contracts + injection without hiding deps.
- [ ] I can predict ripple effects from a dependency diagram.
- [ ] I ran the tests and can explain the fake-collaborators proof.
- [ ] I reviewed the trade-offs (ceremony, hidden coupling, creep).
- [ ] I completed the exercise without copying the billing solution.
