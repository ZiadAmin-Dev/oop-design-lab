# Lesson: Dependency Fundamentals — Know What You Depend On, and What Kind It Is

Every arrow in your graphs has a *kind* and *two faces*. This lesson
teaches the inventory skill: name each dependency, say what code knows
versus what runs, and classify it business, infrastructure, or
external — before Lesson 02 formalizes how to wire them.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 4 — Dependency Management & Dependency Injection
- **Topic folder:** `learning-path/04-dependency-management-and-di/01-dependency-fundamentals/`
- **Prerequisites:** Stage 2, Lesson 04 (Dependency Design — direct/
  transitive arrows, graphs, surface; this lesson *classifies* what
  that lesson *drew*) and [Stage 3, Lesson 06 — DIP](../../03-design-principles/06-solid-dip/README.md)
  (why stable policy lands on contracts).
- **Reference pages:**
  [glossary](../../../docs/glossary/glossary.md),
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [class diagram notation](../../../reference/uml/class-diagrams.md)

**By the end of this lesson you should be able to:**

- define a dependency by its three tests (must exist, must behave,
  change forces re-check) and distinguish it from a mere value;
- separate a dependency's compile-time face (what code *knows*) from
  its runtime face (what actually *runs*);
- recall direct/indirect arrows, change radius, and cycles — and read
  fan-in/fan-out off a graph;
- classify each dependency as **business**, **infrastructure**, or
  **external** — by its role at the boundary, not its implementation;
- hunt hidden/ambient dependencies (`new` inside, globals, `Date`,
  randomness, environment, files) that graphs usually miss;
- run a dependency inventory: nodes → faces → classification →
  volatility → placement (edges vs core), ready for Lesson 02.

---

## 1. Problem / motivation

Bakery counter, enthusiastic first version:

```typescript
export class OrderDesk {
  private stock = new InMemoryStockLedger({ Sourdough: 5 }); // concrete news
  private payment = new DemoPaymentGateway();                // vendor stand-in, welded
  private printer = new MemoryReceiptPrinter();

  placeOrder(item: string, qty: number, cents: number): string {
    if (new Date().getHours() >= 12) throw new Error("closed"); // ambient time, invisible
    const ref = this.payment.charge(cents);                     // SDK-shaped surface
    this.stock.reserve(item, qty);
    const text = `${qty} x ${item} — ${cents} cents (${ref})`;
    this.printer.print(text);
    return text;
  }
}
```

Today: works. Next month: stock moves to a database, the payment
vendor's SDK changes its charge API, the owner wants a “closed at 11
on Sundays” experiment, and receipts go to a real thermal printer.
Every change edits `OrderDesk` — the business policy you most wanted
stable — and the test suite now needs the real clock (tests pass in
the morning, fail after noon) and the real gateway stand-in.

**Pause and predict:** list everything this class depends on —
directly and transitively — and label each one: business,
infrastructure, or external? Which dependencies did the *design*
intend, and which are accidents of `new` and `Date`? That list is
today's skill.

---

## 2. Concept explanation

### 2.1 What a dependency is (three tests)

**A depends on B** when all three hold: B must *exist* for A to work,
B must *behave* as A expects, and a change in B can force A to change
or to be re-checked. Draw it **A ──▶ B** (dependent → dependee).

Consequences of the definition:

- A *value* is not a dependency: the string `"Sourdough"` and the
  number `900` carry no behavior and change nothing. (They become
  relevant inside contracts, but the arrow goes to the *holder* of
  behavior — `StockLedger`, `PaymentGateway`.)
- *Using* is the essence, not importing: a class can import a type it
  never invokes (surface debt, Stage 2 Lesson 04) and can depend on
  something it never imports (a concrete handed in at runtime —
  the compile/runtime split, §2.2, is how such arrows hide).

### 2.2 Two faces: compile-time knowledge vs runtime instance

Every dependency has two faces:

| Face | What it is | In the lab |
|---|---|---|
| **Compile-time** (knowledge) | Types/contracts the code *names*: imports, field types, signatures | `OrderDesk` knows `StockLedger`, `Clock`, `PaymentGateway`, `ReceiptPrinter` |
| **Runtime** (instance) | The actual object executing: chosen at assembly | `InMemoryStockLedger`, `FixedClock`, `DemoPaymentGateway`, `MemoryReceiptPrinter` |

Management leverage lives in keeping the faces *different*: when
knowledge is a small contract, the runtime face can change freely
(vendor, database, fake) without recompiling the policy's source.
When knowledge names the concrete (`private payment = new
DemoPaymentGateway()` — §1), the two faces weld together and every
runtime change is a source edit. A downcast (`as DemoPaymentGateway`)
quietly re-welds them — Stage 3 Lesson 06's “policy reaching around”.

### 2.3 Direct, indirect, radius, cycles (Stage 2 recall, compressed)

- **Direct:** `OrderDesk ──▶ Clock` (one hop, visible in the
  constructor). **Indirect/transitive:** desk ──▶ real gateway impl
  ──▶ vendor SDK ──▶ network stack. You feel transitive changes
  without ever importing them — draw them anyway.
- **Change radius:** reverse-reachable nodes from a changed node.
  High fan-in on a *volatile concrete* is the dangerous shape; high
  fan-in on a *stable contract* is healthy reuse.
- **Cycles:** A ──▶ B ──▶ A couples construction and testing of both;
  break with a contract or a lower shared box (Stage 2, Lesson 04).
- **Fan-out** counts a node's outgoing arrows (the desk's is 4 —
  reasonable for a coordinator); **fan-in** counts incoming.

This lesson's new work starts here: *what kind* is each arrow?

### 2.4 Classification: business, infrastructure, external

| Kind | Meaning | Bakery example | Who changes it | Volatility |
|---|---|---|---|---|
| **Business** | Our rules and domain concepts — the reason the system exists | stock availability *concept*; “closed at cutoff” rule | the business/owner | lowest — changes deliberately |
| **Infrastructure** | Mechanisms serving the business: storage, devices, queues, logs | in-memory ledger impl (Map), receipt printer | us, as mechanisms improve | medium — swap-able mechanisms |
| **External** | Outside our process/control: vendors, OS, network, time | payment vendor (SDK/network/terms), system time | *them*, on their schedule | highest — plan for change & outage |

**Classify by role at the boundary, not by implementation.** The
stock *concept* (`StockLedger` surface) is business; the Map-backed
implementation is infrastructure; a future database ledger changes
the infrastructure arrow, never the business one (Diagram 03's dotted
arrow). Two honest edge cases:

- **Standard library** (`Map`, `Date` types): a stable leaf dependency
  — depending on something *more* stable than you (Stage 3, Lesson 06
  §2.6). Still inventoried; rarely managed.
- **Frameworks/runtimes** (the language runtime, test runner): external
  but effectively fixed for a project — inventory once, note, move on.

Misclassification has a price: treat the payment vendor as
“business” and its outage becomes your policy bug; treat the cutoff
rule as “infrastructure” and a vendor-shaped config format starts
editing your business hours.

### 2.5 Ambient and hidden dependencies (the missing arrows)

The most dangerous dependencies are the ones no graph shows:

- **Construction inside:** `new` in a field/method (§1) — a direct
  arrow disguised as no arrow.
- **Ambient environment:** `new Date()`, `Math.random()`,
  `process.env`, global/singleton state, implicit file/network I/O.
  §1's `new Date().getHours()` makes tests time-dependent and the
  cutoff rule untestable without fighting the real clock.
- **Transitive weight:** importing one vendor class drags its SDK,
  config, and network assumptions into your radius (§2.3).

Detection habit (used in the exercise): search the draft for `new`,
`Date`, `random`, environment reads, and module-level mutable state.
Each hit is either inventoried behind a contract (`SystemClock` is
the *one* legitimate home for ambient time) or it is debt on sight.

### 2.6 The dependency inventory (management, before mechanism)

Managing dependencies starts as bookkeeping, not tooling. For each
dependency, record: **node → direct/indirect → compile-time face →
runtime face → classification → volatility → placement**. Then read
the table for decisions:

- Volatile/external arrows should land on small contracts at the
  *edges* (gateway, clock) so their change radius dies at assembly.
- Business arrows point inward to stable concepts; infrastructure
  arrows point outward to mechanisms.
- Anything unclassifiable or face-welded (§2.2) is tomorrow's edit.

Lesson 02 formalizes *mechanisms* (injection forms, containers,
Composition Root) for graphs inventoried this way. Inventory first —
automating an unexamined graph just wires the wrong thing faster.

### 2.7 What this lesson deliberately does not teach

- **Injection forms/containers/Service Locator** — Lesson 02. This
  lab wires by hand on purpose; the graph is the subject.
- **Contract design depth** (segregation, mockability) — Lesson 03;
  interface *placement* at backend boundaries — Lesson 04.
- **Test-double taxonomy** (dummy/stub/fake/mock/spy) — Stage 8. Here
  fakes appear only as runtime-face swaps proving the two-face split.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/bakery-orders/`](./examples/bakery-orders/README.md).

### Step A — Four contracts, four kinds

```typescript
// business knowledge (concept) — impl is infrastructure
export interface StockLedger {
  available(itemName: string): number;
  reserve(itemName: string, quantity: number): void;
}

// external ambient: time, made visible (§2.5)
export interface Clock {
  nowMinutes(): number;                // 0..1439 in this lab
}

// external vendor: payment promise, SDK stays behind it
export interface PaymentGateway {
  charge(amountCents: number): string;
}

// infrastructure device: the act of printing
export interface ReceiptPrinter {
  print(text: string): void;
}
```

`SystemClock` (real `Date`) and `FixedClock` (deterministic) are the
two runtime faces of `Clock`; exactly one file touches ambient time.

### Step B — Policy sequences its classified dependencies

```typescript
export class OrderDesk {
  constructor(stock: StockLedger, clock: Clock,
              payment: PaymentGateway, printer: ReceiptPrinter,
              cutoffMinutes = 720) { /* fail-fast null guards */ }

  placeOrder(itemName: string, quantity: number, amountCents: number): string {
    if (this.#clock.nowMinutes() >= this.#cutoffMinutes) {
      throw new Error("Bakery orders are closed for today.");   // refuse first
    }
    if (this.#stock.available(cleanItem) < quantity) {
      throw new Error(`Only … available`);                      // refuse before charging
    }
    const reference = this.#payment.charge(amountCents);        // external vendor
    this.#stock.reserve(cleanItem, quantity);                   // business ledger
    const receipt = `${quantity} x ${cleanItem} — ${amountCents} cents (payment ${reference})`;
    this.#printer.print(receipt);                               // infrastructure, last
    return receipt;
  }
}
```

The order of consultations is the policy; the *kinds* determine what
each swap costs. Flow:
[`diagrams/02-order-sequence.md`](./diagrams/02-order-sequence.md);
classification map:
[`diagrams/03-dependency-map.md`](./diagrams/03-dependency-map.md).

### Step C — Assembly chooses runtime faces (compile-time untouched)

```typescript
const desk = new OrderDesk(
  new InMemoryStockLedger({ Sourdough: 5 }),
  new FixedClock(600),            // tests/demos: deterministic time
  new DemoPaymentGateway(),
  new MemoryReceiptPrinter(),
);
desk.placeOrder("Sourdough", 2, 900);
// "2 x Sourdough — 900 cents (payment PAY-1)"
```

Swap in a database ledger or a real gateway later: new runtime-face
classes + this wiring block change; `OrderDesk` source does not (the
tests prove the same with `FixedClock` at/after cutoff).

**Read the class diagram as:** "one business core, four contract
arrows — two landing on external kinds (clock, vendor), two on
business/infrastructure boundary concepts. Implementations arrow
*inward* to the same contracts; that is what makes their change
radius stop at the edge."

```mermaid
classDiagram
    class OrderDesk {
        -stock
        -clock
        -payment
        -printer
        +placeOrder(item, qty, cents) String
    }
    class StockLedger {
        <<interface>>
        +available(item) int
        +reserve(item, qty)
    }
    class Clock {
        <<interface>>
        +nowMinutes() int
    }
    class PaymentGateway {
        <<interface>>
        +charge(cents) String
    }
    class ReceiptPrinter {
        <<interface>>
        +print(text)
    }
    class InMemoryStockLedger {
        +available(item) int
        +reserve(item, qty)
    }
    class SystemClock {
        +nowMinutes() int
    }
    class FixedClock {
        +nowMinutes() int
    }
    class DemoPaymentGateway {
        +charge(cents) String
    }
    class MemoryReceiptPrinter {
        +print(text)
    }
    OrderDesk --> StockLedger : business knowledge
    OrderDesk --> Clock : external ambient
    OrderDesk --> PaymentGateway : external vendor
    OrderDesk --> ReceiptPrinter : infrastructure
    StockLedger <|.. InMemoryStockLedger
    Clock <|.. SystemClock
    Clock <|.. FixedClock
    PaymentGateway <|.. DemoPaymentGateway
    ReceiptPrinter <|.. MemoryReceiptPrinter
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| §1 `new`-inside + ambient `Date` | Zero wiring up front | Hidden arrows; time-flaky tests; vendor/DB changes reopen policy | Rejected — uninventoried is unmanaged |
| **Chosen:** inventory + classified contracts + manual assembly | Every arrow visible, typed, swappable; refusals sequenced | Four small contracts; inventory discipline | Chosen — Lesson 02 adds wiring mechanisms later |
| Container-managed wiring now | One-line assembly at scale | Mechanism before vocabulary; graph stays unexamined | Deferred to Lesson 02 deliberately |
| Treat all deps alike (“just dependencies”) | No classification effort | Vendor outage = policy bug; business rules drift into config formats | Rejected: kind decides placement (§2.4) |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `StockLedger` contract + `InMemoryStockLedger` (seeded counts,
   over-reserve refusal); unknown items read as 0.
2. `Clock` contract + `SystemClock` (the one ambient-time home) +
   `FixedClock` (validated 0..1439, settable).
3. `PaymentGateway` contract + `DemoPaymentGateway` (sequential
   refs, one-shot decline) and `ReceiptPrinter` + memory impl
   (copy-out lines).
4. `OrderDesk(stock, clock, payment, printer, cutoff = 720)`:
   refuse closed/sold-out before charging; charge → reserve → print;
   returns the receipt text.

Build it in small steps:

1. **Inventory §1 first.** Direct/indirect × faces × kind × volatility
   for the welded version. Predict the database-ledger edit count.
2. **Contracts at the boundary.** Classify by role (§2.4) — note the
   stock concept/impl split before writing impls.
3. **Stand-ins.** One falsifiable impl per contract (declining
   gateway, fixed clock) so every runtime face is swappable day one.
4. **Desk sequencing.** Refusals before side effects; prove a decline
   leaves zero traces.
5. **Ambient audit.** Grep your draft for `new`/`Date`/`random`/env —
   each hit must be behind a contract or justified in writing.

Final design: [`examples/bakery-orders/src/order-desk.ts`](./examples/bakery-orders/src/order-desk.ts)
(plus `stock-ledger.ts`, `clock.ts`, `payment-gateway.ts`,
`receipt-printer.ts`, `validation.ts`) with tests in
[`examples/bakery-orders/tests/bakery-orders.test.ts`](./examples/bakery-orders/tests/bakery-orders.test.ts).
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

| Fundamentals claim | Test(s) |
|---|---|
| Runtime faces swap under one knowledge face (§2.2) | `FixedClock` at/after cutoff, declining gateway — desk source never edited |
| Classification by boundary (§2.4) | ledger concept/impl honesty proven at the ledger's own home; desk treats it as knowledge only |
| Ambient contained (§2.5) | `SystemClock` sanity (range) + all desk time behavior via `FixedClock` — tests are time-independent |
| Refusals precede side effects (§2.1/§2.6) | closed & sold-out leave payment/printer/stock untouched; decline reserves and prints nothing, then recovers |
| Values ≠ dependencies (§2.1) | invalid qty/amount/blank item fail validation before any collaborator is touched |
| Stand-in honesty | sequential payment refs, decline-once flag reset, copy-out printer/charge lists, over-reserve refusal unchanged |

Edge cases deliberately covered: order *at* the cutoff minute
(closed), unknown item = 0 available, decline-then-retry. Not tested:
real vendor/network behavior and charge+reserve atomicity (backend
concerns, Stage 10 — noted as honest limits).

---

## 7. Design decisions and notes

- **Decision made:** four boundary contracts classified business/
  external/infrastructure; ambient time confined to `SystemClock`;
  refusals sequenced before side effects; manual assembly with
  deterministic stand-ins (container deferred to Lesson 02).
- **Alternatives rejected:** welded construction, god counter,
  container-first, classify-nothing — reasons in §4.
- **Local note:** [001-bakery-dependency-inventory](./design-decisions/001-bakery-dependency-inventory.md)
- **Design review in one breath:** produce the inventory table for
  any class you review — node, faces, kind, volatility. An arrow you
  cannot fill a row for is a dependency you do not yet manage.

---

## 8. Common mistakes / code smells

- **Face welding.** Field type names the concrete, or `new` inside
  policy (§1) — compile-time face must be the contract (§2.2).
- **Ambient scattering.** `new Date()`, `Math.random()`, env reads,
  globals in business code (§2.5) — one inventoried home per ambient.
- **Misclassification.** Vendor treated as business (its API edits
  your rules) or rules treated as config plumbing (§2.4).
- **Value arrows.** Drawing “depends on the item string” (§2.1) —
  arrows go to behavior/state holders.
- **Invisible transitive weight.** One vendor import drags SDK +
  network into the radius uncounted (§2.3) — inventory depth.
- **Volatile fan-in.** Many classes knowing one concrete vendor type
  — change radius is the whole codebase; invert to a contract.
- **Cycle by convenience.** A ──▶ B ──▶ A “temporarily” (§2.3) —
  break with a lower contract now, not after it hardens.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. Classify the bakery desk's four dependencies, with faces.
   <details><summary>Answer</summary>StockLedger — business concept,
   infra impl (Map now, DB later). Clock — external ambient (knows:
   `Clock`; runs: System/Fixed). PaymentGateway — external vendor.
   ReceiptPrinter — infrastructure device. All direct; vendor SDK/
   network are indirect/transitive behind a real gateway.</details>
2. `OrderDesk` is recompiled against `FixedClock` in tests but its
   source never changes. Which faces changed?
   <details><summary>Answer</summary>Runtime face only (§2.2). The
   compile-time face (`Clock`) is identical — that separation is the
   management win.</details>
3. Why is §1's `new Date().getHours()` worse than a wrong cutoff
   constant?
   <details><summary>Answer</summary>It is an uninventoried ambient
   dependency (§2.5): no arrow, no fake, tests become clock-dependent,
   and the rule cannot be exercised at “11:59” vs “12:00” on demand.
   A constant is at least visible policy.</details>
4. The payment vendor is acquired and its SDK *must* change next
   quarter. Change radius in §1 vs the lab?
   <details><summary>Answer</summary>§1: desk + every caller of its
   SDK-shaped surface (§2.3). Lab: the gateway implementation file +
   assembly line; desk, stock, printer untouched.</details>
5. Small modification: paid orders must also *text* the customer.
   Classify the new dependency and place it.
   <details><summary>Answer</summary>An external notification vendor
   behind a policy-owned `CustomerNotifier` contract, injected at
   assembly, sequenced after printing — same edge placement as the
   payment gateway (§2.4/§2.6). Lesson 02 formalizes the wiring.</details>

Then do the exercise:
[01-flower-deliveries](./exercises/01-flower-deliveries.md) — build
the inventory table first, then the desk. Its complete reference
solution is always in
[`solutions/`](../../../solutions/04-dependency-management-and-di/01-dependency-fundamentals/01-flower-deliveries/README.md).

---

## 10. Further reading and references

- [Glossary](../../../docs/glossary/glossary.md) — dependency,
  transitive, ambient rows
- Stage 2 companions:
  [Lesson 04 — Dependency Design](../../../learning-path/02-relationships-and-dependencies/04-dependency-design/README.md)
  (graphs/surface formalized there),
  [Stage 3 Lesson 06 — DIP](../../../learning-path/03-design-principles/06-solid-dip/README.md)
  (direction rule)
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [Stage 3, Lesson 07 — Additional Principles](../../../learning-path/03-design-principles/07-additional-principles/README.md)
- Next lesson: [02-dependency-injection](../02-dependency-injection/README.md)

## Completion check

- [ ] I can state the three tests for “A depends on B” — and why a
      value fails them.
- [ ] I can name both faces of any dependency in the lab.
- [ ] I can classify business vs infrastructure vs external by
      boundary role, including the stock concept/impl split.
- [ ] I can hunt ambient dependencies (`new`, `Date`, env, globals).
- [ ] I ran the tests and can explain refusal-before-side-effect
      sequencing under each classified dependency.
- [ ] I completed the exercise inventory before coding it.
